import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Eye,
  EyeOff,
  Focus,
  Grid,
  Minus,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  EXHIBITION_CATEGORIES,
  NEURAL_EDGES,
  NEURAL_NODES,
  getCategoryById,
} from '../data/exhibitionData';
import { CategoryId, NeuralEdge, NeuralNode } from '../types/exhibition';

interface NeuralNetworkMapProps {
  activeArtistId?: string;
  activeArtworkId?: string;
  fullViewport?: boolean;
}

const WORLD_W = 1920;
const WORLD_H = 1260;
const WORLD_CX = 960;
const WORLD_CY = 630;
const SNAP_GRID = 24;

interface CelestialGlyph {
  id: number;
  x: number;
  y: number;
  r: number;
  color: string;
  opacity: number;
  minOpacity: number;
  maxOpacity: number;
  dur: string;
  delay: string;
  engravedCross: boolean;
  ringed: boolean;
}

function createCopperplateStars(count: number, width: number, height: number, seedOffset = 0): CelestialGlyph[] {
  const palette = ['#EAE3D2', '#CBB07A', '#C8C4BC', '#9FAEC2'];
  const stars: CelestialGlyph[] = [];
  for (let i = 0; i < count; i++) {
    const n = i + 1 + seedOffset * 137;
    const rx = Math.abs(Math.sin(n * 12.9898 + 78.233) * 43758.5453) % 1;
    const ry = Math.abs(Math.sin(n * 93.9898 + 19.133) * 24634.6345) % 1;
    const rs = Math.abs(Math.sin(n * 45.164 + 31.7) * 19532.123) % 1;
    const rc = Math.abs(Math.sin(n * 63.726 + 9.4) * 31942.811) % 1;
    const rt = Math.abs(Math.sin(n * 27.419 + 51.2) * 15842.931) % 1;
    const rd = Math.abs(Math.sin(n * 71.137 + 14.8) * 28311.417) % 1;

    const isMajor = rs > 0.87;
    const isMedium = rs > 0.52;
    const baseOpacity = isMajor ? 0.72 : isMedium ? 0.48 : 0.3;
    const durVal = (2.6 + rt * 4.2).toFixed(2);
    const delayVal = (rd * 5.8).toFixed(2);

    stars.push({
      id: i,
      x: Math.round(rx * width * 10) / 10,
      y: Math.round(ry * height * 10) / 10,
      r: isMajor ? 1.65 : isMedium ? 1.1 : 0.72,
      color: palette[Math.floor(rc * palette.length)],
      opacity: baseOpacity,
      minOpacity: Number(Math.max(0.1, baseOpacity * 0.28).toFixed(2)),
      maxOpacity: Number(Math.min(0.95, baseOpacity * 1.45).toFixed(2)),
      dur: `${durVal}s`,
      delay: `${delayVal}s`,
      engravedCross: rs > 0.91,
      ringed: rs > 0.955,
    });
  }
  return stars;
}

const OUTER_STARS = createCopperplateStars(82, 100, 100, 11);
const WORLD_STARS = createCopperplateStars(140, WORLD_W, WORLD_H, 37);

// Engraved degree ticks along the r=640 celestial dial
const DEGREE_TICKS = Array.from({ length: 72 }, (_, idx) => {
  const deg = idx * 5;
  const rad = (deg * Math.PI) / 180;
  const rOuter = 640;
  const isMajor = deg % 30 === 0;
  const isMid = deg % 15 === 0;
  const rInner = isMajor ? 620 : isMid ? 628 : 634;
  return {
    deg,
    isMajor,
    x1: WORLD_CX + rInner * Math.cos(rad),
    y1: WORLD_CY + rInner * Math.sin(rad),
    x2: WORLD_CX + rOuter * Math.cos(rad),
    y2: WORLD_CY + rOuter * Math.sin(rad),
    tx: WORLD_CX + 660 * Math.cos(rad),
    ty: WORLD_CY + 660 * Math.sin(rad),
  };
});

function buildInitialPositions(): Record<string, { x: number; y: number }> {
  const map: Record<string, { x: number; y: number }> = {};
  NEURAL_NODES.forEach((n) => {
    map[n.id] = { x: n.x, y: n.y };
  });
  return map;
}

function computeEdgeGeometry(
  sp: { x: number; y: number },
  tp: { x: number; y: number },
  edge: NeuralEdge
) {
  const bias = edge.curveBias ?? 0.08;
  const t = edge.labelT ?? 0.5;
  const dx = tp.x - sp.x;
  const dy = tp.y - sp.y;
  const midX = (sp.x + tp.x) / 2;
  const midY = (sp.y + tp.y) / 2;
  const cx = midX - dy * bias;
  const cy = midY + dx * bias;
  const d = `M ${sp.x} ${sp.y} Q ${cx} ${cy} ${tp.x} ${tp.y}`;

  const oneMinusT = 1 - t;
  const lx = oneMinusT * oneMinusT * sp.x + 2 * oneMinusT * t * cx + t * t * tp.x;
  const ly = oneMinusT * oneMinusT * sp.y + 2 * oneMinusT * t * cy + t * t * tp.y;

  return { d, lx, ly };
}

export function NeuralNetworkMap({
  activeArtistId,
  activeArtworkId,
  fullViewport = true,
}: NeuralNetworkMapProps) {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(
    buildInitialPositions
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [categoryModalId, setCategoryModalId] = useState<CategoryId | null>(null);
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [suppressedHoverId, setSuppressedHoverId] = useState<string | null>(null);
  const [hasMovedNodes, setHasMovedNodes] = useState(false);
  const [showEdgeLabels, setShowEdgeLabels] = useState(true);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  const suppressClickRef = useRef(false);
  zoomRef.current = zoom;
  panRef.current = pan;

  const panDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ active: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });

  const nodeDragRef = useRef<{
    nodeId: string | null;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({ nodeId: null, startClientX: 0, startClientY: 0, origX: 0, origY: 0, moved: false });

  const fitToContainer = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const fitScale = Math.min(rect.width / WORLD_W, rect.height / WORLD_H) * 0.92;
    const clampedScale = Math.max(0.45, Math.min(1.15, fitScale));
    setZoom(clampedScale);
    setPan({
      x: (rect.width - WORLD_W * clampedScale) / 2,
      y: (rect.height - WORLD_H * clampedScale) / 2,
    });
  }, []);

  useEffect(() => {
    fitToContainer();
    const onResize = () => fitToContainer();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitToContainer]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const currentZoom = zoomRef.current;
      const currentPan = panRef.current;
      const factor = Math.exp(-e.deltaY * 0.0014);
      const nextZoom = Math.max(0.38, Math.min(2.2, currentZoom * factor));

      const wx = (mx - currentPan.x) / currentZoom;
      const wy = (my - currentPan.y) / currentZoom;

      setZoom(nextZoom);
      setPan({
        x: mx - wx * nextZoom,
        y: my - wy * nextZoom,
      });
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (nodeDragRef.current.nodeId) {
        const id = nodeDragRef.current.nodeId;
        const dxScreen = e.clientX - nodeDragRef.current.startClientX;
        const dyScreen = e.clientY - nodeDragRef.current.startClientY;

        if (!nodeDragRef.current.moved && Math.hypot(dxScreen, dyScreen) <= 8) {
          return;
        }

        if (!nodeDragRef.current.moved) {
          nodeDragRef.current.moved = true;
          setDraggingNodeId(id);
          setSuppressedHoverId(id);
        }

        const scale = zoomRef.current;
        const nextX = nodeDragRef.current.origX + dxScreen / scale;
        const nextY = nodeDragRef.current.origY + dyScreen / scale;
        setPositions((prev) => ({
          ...prev,
          [id]: { x: nextX, y: nextY },
        }));
        return;
      }

      if (panDragRef.current.active) {
        const dx = e.clientX - panDragRef.current.startX;
        const dy = e.clientY - panDragRef.current.startY;
        setPan({
          x: panDragRef.current.origPanX + dx,
          y: panDragRef.current.origPanY + dy,
        });
      }
    };

    const handlePointerUp = () => {
      if (nodeDragRef.current.nodeId) {
        const { nodeId, moved } = nodeDragRef.current;
        if (moved && nodeId) {
          suppressClickRef.current = true;
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 80);

          setPositions((prev) => {
            const cur = prev[nodeId];
            if (!cur) return prev;
            return {
              ...prev,
              [nodeId]: {
                x: Math.round(cur.x / SNAP_GRID) * SNAP_GRID,
                y: Math.round(cur.y / SNAP_GRID) * SNAP_GRID,
              },
            };
          });
          setHasMovedNodes(true);
        }
        nodeDragRef.current.nodeId = null;
        setDraggingNodeId(null);
      }

      if (panDragRef.current.active) {
        panDragRef.current.active = false;
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const startCanvasPan = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('[data-node-card="true"]')) return;
    if ((e.target as HTMLElement).closest('[data-edge-label="true"]')) return;
    panDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  };

  const startNodeDrag = (e: React.PointerEvent<HTMLElement>, node: NeuralNode) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const pos = positions[node.id] || { x: node.x, y: node.y };
    suppressClickRef.current = false;
    nodeDragRef.current = {
      nodeId: node.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      moved: false,
    };
  };

  const handleNodeClick = (node: NeuralNode) => {
    if (suppressClickRef.current || nodeDragRef.current.moved) return;

    if (node.kind === 'theme') {
      setSelectedCategory(null);
      setCategoryModalId(null);
      fitToContainer();
      return;
    }

    if (node.kind === 'category' && node.categoryId) {
      setSelectedCategory(node.categoryId);
      setCategoryModalId(node.categoryId);
      return;
    }

    if (node.kind === 'artwork' && node.artistId) {
      if (node.artworkId) {
        navigate(`/artist/${node.artistId}/artwork/${node.artworkId}`);
      } else {
        navigate(`/artist/${node.artistId}`);
      }
    }
  };

  useEffect(() => {
    if (!categoryModalId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCategoryModalId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [categoryModalId]);

  const handleResetLayout = () => {
    setPositions(buildInitialPositions());
    setHasMovedNodes(false);
    setSuppressedHoverId(null);
    setSelectedCategory(null);
    setCategoryModalId(null);
    fitToContainer();
  };

  const zoomAtCenter = (delta: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const nextZoom = Math.max(0.38, Math.min(2.2, zoom * delta));
    const wx = (cx - pan.x) / zoom;
    const wy = (cy - pan.y) / zoom;
    setZoom(nextZoom);
    setPan({
      x: cx - wx * nextZoom,
      y: cy - wy * nextZoom,
    });
  };

  const hoveredEdge = useMemo(
    () => NEURAL_EDGES.find((e) => e.id === hoveredEdgeId),
    [hoveredEdgeId]
  );

  const isNodeHighlighted = (node: NeuralNode) => {
    if (hoveredEdge) {
      return node.id === hoveredEdge.from || node.id === hoveredEdge.to;
    }
    if (hoveredNodeId) {
      if (node.id === hoveredNodeId) return true;
      const connected = NEURAL_EDGES.some(
        (e) =>
          (e.from === hoveredNodeId && e.to === node.id) ||
          (e.to === hoveredNodeId && e.from === node.id)
      );
      if (connected) return true;
    }
    if (!selectedCategory) return true;
    if (node.kind === 'theme') return true;
    return node.categoryId === selectedCategory;
  };

  const computedEdges = useMemo(() => {
    return NEURAL_EDGES.map((edge) => {
      const sNode = NEURAL_NODES.find((n) => n.id === edge.from);
      const tNode = NEURAL_NODES.find((n) => n.id === edge.to);
      if (!sNode || !tNode) return null;

      const sp = positions[sNode.id] || { x: sNode.x, y: sNode.y };
      const tp = positions[tNode.id] || { x: tNode.x, y: tNode.y };
      const geom = computeEdgeGeometry(sp, tp, edge);

      let stroke = '#84A3C4';
      let labelBorder = '#363C46';
      let labelText = '#C6D4E4';
      let strokeWidth = 1.5;
      let dashArray: string | undefined = '5 4';
      let marker = 'url(#copper-arrow-cross)';

      if (edge.style === 'hub') {
        const cat = getCategoryById(tNode.categoryId);
        stroke = cat.accentColor;
        labelBorder = cat.accentColor;
        labelText = cat.accentColor;
        strokeWidth = 2.1;
        dashArray = undefined;
        marker = 'url(#copper-arrow-ivory)';
      } else if (edge.style === 'branch') {
        const cat = getCategoryById(sNode.categoryId);
        stroke = cat.accentColor;
        labelBorder = '#33333B';
        labelText = '#D6D2CA';
        strokeWidth = 1.65;
        dashArray = '6 4';
        marker = 'url(#copper-arrow-ivory)';
      } else if (edge.style === 'transmission') {
        stroke = '#C86D5B';
        labelBorder = '#C86D5B';
        labelText = '#EBB2A6';
        strokeWidth = 2.3;
        dashArray = undefined;
        marker = 'url(#copper-arrow-terracotta)';
      }

      const connectedToHover =
        (hoveredNodeId !== null &&
          (edge.from === hoveredNodeId || edge.to === hoveredNodeId)) ||
        hoveredEdgeId === edge.id;

      const categoryDimmed =
        selectedCategory !== null &&
        sNode.categoryId !== selectedCategory &&
        tNode.categoryId !== selectedCategory;

      const hoverDimmed =
        (hoveredNodeId !== null || hoveredEdgeId !== null) && !connectedToHover;

      return {
        edge,
        sNode,
        tNode,
        ...geom,
        stroke,
        labelBorder,
        labelText,
        strokeWidth: connectedToHover ? strokeWidth + 1.1 : strokeWidth,
        dashArray,
        marker,
        connectedToHover,
        categoryDimmed,
        hoverDimmed,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [positions, hoveredNodeId, hoveredEdgeId, selectedCategory]);

  return (
    <section
      id="neural-network"
      aria-label="真实与谎言 黑金天文星象神经网络图谱"
      className="relative bg-[#0C0C0E] text-[#F2EFE9] border-b border-[#26262C]"
    >
      {/* Top Category Filter & Copperplate Relationship Legend Bar */}
      <div className="border-b border-[#222228] bg-[#09090B]/95 px-4 sm:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-[#98958E] mr-1">星群分类:</span>
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className={`px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                selectedCategory === null
                  ? 'bg-[#F2EFE9] text-[#0C0C0E] border-[#F2EFE9]'
                  : 'bg-[#151519] text-[#B8B4AC] border-[#2C2C34] hover:text-[#F2EFE9] hover:border-[#4E4E5A]'
              }`}
            >
              全部作品
            </button>
            {EXHIBITION_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setSelectedCategory((prev) => (prev === cat.id ? null : cat.id))
                  }
                  className={`px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[#0C0C0E] font-semibold'
                      : 'bg-[#151519] text-[#DCD8CF] border-[#2C2C34] hover:border-[#52525E]'
                  }`}
                  style={
                    active
                      ? { backgroundColor: cat.accentColor, borderColor: cat.accentColor }
                      : undefined
                  }
                >
                  {cat.code}｜{cat.title}
                </button>
              );
            })}
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setCategoryModalId(selectedCategory)}
                className="px-2.5 py-1 text-xs font-medium border border-[#464652] bg-[#1A1A20] text-[#F2EFE9] hover:border-[#F2EFE9] transition-colors cursor-pointer whitespace-nowrap"
              >
                阅读导语正文
              </button>
            )}
          </div>

          <div className="hidden xl:flex items-center gap-4 text-[11px] font-mono text-[#98958E]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-[2px] bg-[#C86D5B] inline-block" />
              <span>直接观念传递</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0 border-t border-dashed border-[#84A3C4] inline-block" />
              <span>跨代技法呼应</span>
            </span>
            <span className="text-[#45454F]">·</span>
            <span>滚轮缩放 · 悬停展开 · 点击进入详情</span>
          </div>
        </div>
      </div>

      {/* Main Obsidian Copperplate Star-Chart Canvas */}
      <div
        ref={containerRef}
        onPointerDown={startCanvasPan}
        className={`relative w-full overflow-hidden bg-[#0C0C0E] select-none cursor-grab active:cursor-grabbing touch-none ${
          fullViewport ? 'h-[calc(100vh-112px)] min-h-[620px]' : 'h-[680px]'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70% 60% at 50% 48%, rgba(36, 35, 40, 0.55) 0%, rgba(18, 18, 22, 0.6) 46%, rgba(8, 8, 10, 0.96) 88%)',
        }}
      >
        {/* Outer Subtle Copperplate Field Stars */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {OUTER_STARS.map((star) => (
            <circle
              key={`outer-star-${star.id}`}
              cx={star.x}
              cy={star.y}
              r={star.r * 0.085}
              fill={star.color}
              opacity={star.opacity * 0.78}
              className="star-twinkle"
              style={
                {
                  '--star-min': star.minOpacity,
                  '--star-max': star.maxOpacity,
                  '--star-dur': star.dur,
                  '--star-delay': star.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </svg>

        {/* Synchronized Cosmic Copperplate World Space */}
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: `${WORLD_W}px`,
            height: `${WORLD_H}px`,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* Layer 1: Obsidian Wash, Copperplate Astrolabe Rings, Degree Ticks & Mineral Edges */}
          <svg
            width={WORLD_W}
            height={WORLD_H}
            viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
            className="absolute inset-0 pointer-events-auto"
          >
            <defs>
              {/* Soft Magnetic Grid Ticks */}
              <pattern id="obsidian-grid" width="48" height="48" patternUnits="userSpaceOnUse">
                <path
                  d="M 48 0 L 0 0 0 48"
                  fill="none"
                  stroke="#1B1B21"
                  strokeWidth="0.7"
                  strokeOpacity="0.85"
                />
                <circle cx="0" cy="0" r="0.85" fill="#383842" fillOpacity="0.65" />
              </pattern>

              {/* Restrained Charcoal & Warm Mineral Washes */}
              <radialGradient id="wash-center" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#CBB07A" stopOpacity="0.09" />
                <stop offset="55%" stopColor="#84A3C4" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#0C0C0E" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="wash-cobalt" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#84A3C4" stopOpacity="0.09" />
                <stop offset="100%" stopColor="#0C0C0E" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="wash-terracotta" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#C87868" stopOpacity="0.09" />
                <stop offset="100%" stopColor="#0C0C0E" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="wash-ochre" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#CBB07A" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#0C0C0E" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="wash-sage" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#7EA99C" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#0C0C0E" stopOpacity="0" />
              </radialGradient>

              <filter id="soft-halo" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <marker
                id="copper-arrow-cross"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#84A3C4" />
              </marker>

              <marker
                id="copper-arrow-ivory"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#F2EFE9" />
              </marker>

              <marker
                id="copper-arrow-terracotta"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#C86D5B" />
              </marker>
            </defs>

            {/* Subtle Star-Map Alignment Lattice */}
            <rect width={WORLD_W} height={WORLD_H} fill="url(#obsidian-grid)" />

            {/* Atmospheric Constellation Washes (Clockwise 01->02->03->04) */}
            <circle cx={WORLD_CX} cy={WORLD_CY} r="420" fill="url(#wash-center)" />
            <circle cx="420" cy="300" r="340" fill="url(#wash-terracotta)" />
            <circle cx="1480" cy="300" r="350" fill="url(#wash-sage)" />
            <circle cx="1480" cy="940" r="350" fill="url(#wash-cobalt)" />
            <circle cx="420" cy="940" r="340" fill="url(#wash-ochre)" />

            {/* Fine Bronze & Graphite Astronomical Orbital Chart */}
            <g fill="none">
              {/* Concentric Astrolabe Rings */}
              <circle cx={WORLD_CX} cy={WORLD_CY} r="215" stroke="#423D36" strokeWidth="1" strokeDasharray="3 5" strokeOpacity="0.7" />
              <circle cx={WORLD_CX} cy={WORLD_CY} r="430" stroke="#34343D" strokeWidth="1" strokeOpacity="0.75" />
              <circle cx={WORLD_CX} cy={WORLD_CY} r="640" stroke="#5E5442" strokeWidth="1.15" strokeOpacity="0.72" />
              <circle cx={WORLD_CX} cy={WORLD_CY} r="647" stroke="#2D2D35" strokeWidth="0.7" strokeOpacity="0.65" />
              <circle cx={WORLD_CX} cy={WORLD_CY} r="880" stroke="#282830" strokeWidth="0.9" strokeDasharray="5 7" strokeOpacity="0.6" />

              {/* Tilted Ecliptic Copperplate Orbit */}
              <ellipse
                cx={WORLD_CX}
                cy={WORLD_CY}
                rx="780"
                ry="365"
                transform={`rotate(-14 ${WORLD_CX} ${WORLD_CY})`}
                stroke="#756850"
                strokeWidth="0.95"
                strokeDasharray="6 4"
                strokeOpacity="0.45"
              />

              {/* Meridian & Diagonal Astronomical Axes */}
              <line x1={WORLD_CX} y1="24" x2={WORLD_CX} y2={WORLD_H - 24} stroke="#2E2E36" strokeWidth="0.9" strokeOpacity="0.65" />
              <line x1="40" y1={WORLD_CY} x2={WORLD_W - 40} y2={WORLD_CY} stroke="#2E2E36" strokeWidth="0.9" strokeOpacity="0.65" />
              <line x1="200" y1="120" x2={WORLD_W - 200} y2={WORLD_H - 120} stroke="#27272E" strokeWidth="0.75" strokeDasharray="3 6" strokeOpacity="0.55" />
              <line x1={WORLD_W - 200} y1="120" x2="200" y2={WORLD_H - 120} stroke="#27272E" strokeWidth="0.75" strokeDasharray="3 6" strokeOpacity="0.55" />

              {/* Engraved Degree Ticks along the Celestial Ring (r=640) */}
              {DEGREE_TICKS.map((tick) => (
                <g key={`tick-${tick.deg}`}>
                  <line
                    x1={tick.x1}
                    y1={tick.y1}
                    x2={tick.x2}
                    y2={tick.y2}
                    stroke={tick.isMajor ? '#A79674' : '#3C3C46'}
                    strokeWidth={tick.isMajor ? 1.15 : 0.75}
                    strokeOpacity={tick.isMajor ? 0.72 : 0.6}
                  />
                  {tick.deg % 90 === 0 && (
                    <text
                      x={tick.tx}
                      y={tick.ty}
                      fill="#A79674"
                      fillOpacity="0.78"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {tick.deg}°
                    </text>
                  )}
                </g>
              ))}
            </g>

            {/* Engraved & Twinkling Copperplate Star Magnitude Symbols */}
            <g>
              {WORLD_STARS.map((star) => (
                <g
                  key={`copper-star-${star.id}`}
                  className="star-twinkle"
                  style={
                    {
                      '--star-min': star.minOpacity,
                      '--star-max': star.maxOpacity,
                      '--star-dur': star.dur,
                      '--star-delay': star.delay,
                    } as React.CSSProperties
                  }
                >
                  {star.engravedCross && (
                    <circle
                      cx={star.x}
                      cy={star.y}
                      r={star.r * 3.4}
                      fill={star.color}
                      fillOpacity="0.16"
                      className="star-halo-pulse"
                      style={
                        {
                          '--star-dur': star.dur,
                          '--star-delay': star.delay,
                        } as React.CSSProperties
                      }
                    />
                  )}
                  <circle cx={star.x} cy={star.y} r={star.r} fill={star.color} />
                  {star.ringed && (
                    <circle
                      cx={star.x}
                      cy={star.y}
                      r={star.r + 3.4}
                      fill="none"
                      stroke={star.color}
                      strokeWidth="0.6"
                      strokeOpacity="0.65"
                    />
                  )}
                  {star.engravedCross && (
                    <path
                      d={`M ${star.x - 6} ${star.y} L ${star.x + 6} ${star.y} M ${star.x} ${star.y - 6} L ${star.x} ${star.y + 6}`}
                      stroke={star.color}
                      strokeWidth="0.65"
                      strokeOpacity="0.74"
                    />
                  )}
                </g>
              ))}
            </g>

            {/* Morandi Mineral Constellation Edges */}
            {computedEdges.map((item) => {
              const {
                edge,
                d,
                lx,
                ly,
                stroke,
                strokeWidth,
                dashArray,
                marker,
                connectedToHover,
                categoryDimmed,
                hoverDimmed,
              } = item;

              const opacity = categoryDimmed
                ? 0.16
                : hoverDimmed
                ? 0.25
                : connectedToHover || edge.style === 'hub' || edge.style === 'transmission'
                ? 0.96
                : 0.76;

              const showPulse =
                !categoryDimmed &&
                !hoverDimmed &&
                (connectedToHover || edge.style === 'transmission');

              return (
                <g
                  key={edge.id}
                  onMouseEnter={() => setHoveredEdgeId(edge.id)}
                  onMouseLeave={() => setHoveredEdgeId(null)}
                  className="cursor-pointer"
                  opacity={opacity}
                >
                  <path d={d} fill="none" stroke="transparent" strokeWidth="22" />
                  <path
                    d={d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={dashArray}
                    markerEnd={marker}
                    filter={
                      connectedToHover || edge.style === 'transmission'
                        ? 'url(#soft-halo)'
                        : undefined
                    }
                  />

                  {showPulse && (
                    <circle r={connectedToHover ? 2.8 : 2.2} fill="#F2EFE9" filter="url(#soft-halo)">
                      <animateMotion
                        dur={connectedToHover ? '2.8s' : '4.6s'}
                        repeatCount="indefinite"
                        path={d}
                      />
                    </circle>
                  )}

                  {edge.style !== 'hub' && !showEdgeLabels && (
                    <circle
                      cx={lx}
                      cy={ly}
                      r={connectedToHover || edge.style === 'transmission' ? 3.8 : 2.8}
                      fill={edge.style === 'transmission' ? '#C86D5B' : stroke}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Layer 1.5: On-Line Engraved Relationship Plaques */}
          {showEdgeLabels &&
            computedEdges.map((item) => {
              const {
                edge,
                lx,
                ly,
                labelBorder,
                labelText,
                connectedToHover,
                categoryDimmed,
                hoverDimmed,
              } = item;

              const opacity = categoryDimmed
                ? 0.14
                : hoverDimmed
                ? 0.24
                : 1;

              return (
                <div
                  key={`label-${edge.id}`}
                  data-edge-label="true"
                  onMouseEnter={() => setHoveredEdgeId(edge.id)}
                  onMouseLeave={() => setHoveredEdgeId(null)}
                  style={{
                    left: `${lx}px`,
                    top: `${ly}px`,
                    transform: 'translate(-50%, -50%)',
                    borderColor: connectedToHover ? '#F2EFE9' : labelBorder,
                    color: connectedToHover ? '#F2EFE9' : labelText,
                    opacity,
                  }}
                  className={`absolute z-10 px-2 py-[3px] bg-[#111114]/94 border text-[10.5px] font-mono leading-none whitespace-nowrap cursor-pointer transition-all duration-150 ${
                    connectedToHover
                      ? 'scale-105 shadow-[0_8px_22px_rgba(0,0,0,0.8)]'
                      : 'shadow-[0_3px_12px_rgba(0,0,0,0.65)]'
                  }`}
                >
                  {edge.label}
                </div>
              );
            })}

          {/* Layer 2: Draggable, Magnetic-Snap Exhibition Nodes */}
          {NEURAL_NODES.map((node) => {
            const pos = positions[node.id] || { x: node.x, y: node.y };
            const isDragging = draggingNodeId === node.id;
            const isHovered = hoveredNodeId === node.id;
            const highlighted = isNodeHighlighted(node);

            const baseTransition = isDragging
              ? 'transition-none'
              : 'transition-[left,top,opacity,box-shadow,border-color,width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]';

            // 1. CENTER EXHIBITION THEME HUB: 《真实与谎言》
            if (node.kind === 'theme') {
              return (
                <div
                  key={node.id}
                  data-node-card="true"
                  onPointerDown={(e) => startNodeDrag(e, node)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNodeClick(node);
                  }}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => {
                    setHoveredNodeId(null);
                    if (suppressedHoverId === node.id) setSuppressedHoverId(null);
                  }}
                  style={{
                    left: `${pos.x}px`,
                    top: `${pos.y}px`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute w-[240px] bg-[#151519]/96 border px-6 py-5 text-center cursor-grab active:cursor-grabbing ${baseTransition} ${
                    isHovered || isDragging
                      ? 'z-40 border-[#C86D5B] shadow-[0_18px_48px_rgba(0,0,0,0.88)]'
                      : 'z-20 border-[#4A4742] shadow-[0_12px_36px_rgba(0,0,0,0.75)]'
                  }`}
                >
                  <div className="font-mono text-[10px] tracking-[0.18em] text-[#98958E]">
                    {node.subtitle}
                  </div>
                  <div className="font-display text-3xl font-semibold tracking-tight text-[#F2EFE9] mt-1">
                    {node.title}
                  </div>
                  <div className="font-mono text-[11px] text-[#C87868] mt-2">
                    {node.meta}
                  </div>
                </div>
              );
            }

            // 2. MAJOR CATEGORY HUBS
            if (node.kind === 'category') {
              const cat = getCategoryById(node.categoryId);
              const isSelected = selectedCategory === cat.id;

              return (
                <div
                  key={node.id}
                  data-node-card="true"
                  onPointerDown={(e) => startNodeDrag(e, node)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNodeClick(node);
                  }}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => {
                    setHoveredNodeId(null);
                    if (suppressedHoverId === node.id) setSuppressedHoverId(null);
                  }}
                  style={{
                    left: `${pos.x}px`,
                    top: `${pos.y}px`,
                    transform: 'translate(-50%, -50%)',
                    borderColor: isHovered || isSelected ? cat.accentColor : '#2E2E36',
                    backgroundColor: isSelected ? cat.softBg : 'rgba(21, 21, 25, 0.96)',
                    opacity: highlighted ? 1 : 0.24,
                  }}
                  className={`absolute w-[232px] border px-4 py-3.5 cursor-pointer ${baseTransition} ${
                    isHovered || isDragging
                      ? 'z-40 shadow-[0_18px_44px_rgba(0,0,0,0.85)]'
                      : 'z-20 shadow-[0_10px_28px_rgba(0,0,0,0.68)]'
                  }`}
                >
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px]"
                    style={{ backgroundColor: cat.accentColor }}
                  />
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span style={{ color: cat.accentColor }} className="font-medium">
                      {node.meta}
                    </span>
                    <span className="text-[#9E9B94]">
                      {isSelected ? '点击读导语' : '导语 · 筛选'}
                    </span>
                  </div>
                  <div className="font-display text-[15px] font-semibold text-[#F2EFE9] mt-1">
                    {node.title}
                  </div>
                  <div className="font-mono text-[9.5px] text-[#908D86] mt-1 tracking-wide leading-snug">
                    {node.subtitle}
                  </div>
                </div>
              );
            }

            // 3. ARTWORK NODES: Text-Only Resting Card -> In-Place Hover Expansion
            const cat = getCategoryById(node.categoryId);
            const isCurrentWork =
              (activeArtworkId && node.artworkId === activeArtworkId) ||
              (!activeArtworkId && activeArtistId && node.artistId === activeArtistId);
            const expanded =
              isHovered && !isDragging && suppressedHoverId !== node.id;

            return (
              <article
                key={node.id}
                data-node-card="true"
                onPointerDown={(e) => startNodeDrag(e, node)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNodeClick(node);
                }}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => {
                  setHoveredNodeId(null);
                  if (suppressedHoverId === node.id) {
                    setSuppressedHoverId(null);
                  }
                }}
                style={{
                  left: `${pos.x}px`,
                  top: `${pos.y}px`,
                  transform: 'translate(-50%, -50%)',
                  borderColor:
                    expanded || isCurrentWork || isDragging
                      ? cat.accentColor
                      : '#2E2E36',
                  opacity: highlighted ? 1 : 0.22,
                }}
                className={`absolute border bg-[#151519]/96 cursor-pointer ${baseTransition} ${
                  expanded
                    ? 'w-[288px] z-50 shadow-[0_24px_60px_rgba(0,0,0,0.92)]'
                    : isDragging
                    ? 'w-[218px] z-40 shadow-[0_16px_42px_rgba(0,0,0,0.85)] cursor-grabbing'
                    : 'w-[218px] z-20 shadow-[0_10px_28px_rgba(0,0,0,0.68)]'
                }`}
              >
                <div
                  className="h-[2px] w-full"
                  style={{
                    backgroundColor: isCurrentWork ? '#C86D5B' : cat.accentColor,
                  }}
                />

                <div className="px-3.5 py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span style={{ color: cat.accentColor }}>
                      {node.mediaLabel || '馆藏作品'}
                    </span>
                    <span className="text-[#86837C] tabular-nums">
                      {node.meta.split('·')[0].trim()}
                    </span>
                  </div>

                  <h3 className="font-display text-[15px] font-semibold leading-snug text-[#F2EFE9]">
                    {node.title}
                  </h3>

                  <div className="text-xs text-[#A8A49D]">{node.subtitle}</div>
                </div>

                {expanded && (
                  <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-[#26262E] bg-[#1C1C22]">
                    {node.thumbnail && (
                      <div className="overflow-hidden border border-[#2F2F38] bg-[#0D0D10]">
                        <img
                          src={node.thumbnail}
                          alt={node.title}
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="w-full h-36 object-cover block pointer-events-none select-none"
                        />
                      </div>
                    )}

                    <div className="text-[11px] font-mono text-[#9E9B94]">
                      {node.meta}
                    </div>

                    {node.excerpt && (
                      <p className="text-xs leading-relaxed text-[#D6D2CA]">
                        {node.excerpt}
                      </p>
                    )}

                    <div
                      className="pt-2 border-t border-[#2A2A32] flex items-center justify-between text-xs font-medium"
                      style={{ color: cat.accentColor }}
                    >
                      <span>点击进入作品详情介绍</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Top-Left Live Edge Relationship Readout */}
        {hoveredEdge && (
          <div className="pointer-events-none absolute top-4 left-4 right-4 sm:right-auto sm:max-w-lg bg-[#121216]/96 border border-[#C86D5B] px-4 py-3 text-xs space-y-1 z-30 shadow-[0_14px_38px_rgba(0,0,0,0.82)]">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-[#DC8E7E]">
              <span>神经网络关系连线</span>
              <span>·</span>
              <span>{hoveredEdge.label}</span>
            </div>
            <div className="text-[#F2EFE9] leading-relaxed">{hoveredEdge.thesis}</div>
          </div>
        )}

        {/* Bottom Floating Obsidian Gallery Utility Bar */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 bg-[#111114]/95 backdrop-blur-md text-[#F2EFE9] px-2 py-1.5 border border-[#2E2E36] shadow-[0_14px_40px_rgba(0,0,0,0.85)]">
          <button
            type="button"
            onClick={() => navigate('/')}
            title="返回展览序言"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs hover:bg-[#1E1E24] transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">序言</span>
          </button>

          <span className="w-px h-4 bg-[#282830]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => zoomAtCenter(1.18)}
            aria-label="放大图谱"
            className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#1E1E24] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <span className="px-1.5 font-mono text-[11px] tabular-nums text-[#A3A098]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => zoomAtCenter(0.85)}
            aria-label="缩小图谱"
            className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#1E1E24] transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-[#282830]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setShowEdgeLabels((v) => !v)}
            title={showEdgeLabels ? '隐藏连线关系文字' : '显示连线关系文字'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs hover:bg-[#1E1E24] transition-colors cursor-pointer whitespace-nowrap ${
              showEdgeLabels ? 'text-[#F2EFE9]' : 'text-[#78756E]'
            }`}
          >
            {showEdgeLabels ? (
              <Eye className="w-3.5 h-3.5 text-[#84A3C4]" aria-hidden="true" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="hidden md:inline">关系标注</span>
          </button>

          <button
            type="button"
            onClick={fitToContainer}
            title="居中主题视角"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs hover:bg-[#1E1E24] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Focus className="w-3.5 h-3.5 text-[#C86D5B]" aria-hidden="true" />
            <span className="hidden sm:inline">居中视角</span>
          </button>

          <button
            type="button"
            onClick={handleResetLayout}
            title="一键重置卡片位置与视角"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap ${
              hasMovedNodes
                ? 'text-[#C86D5B] hover:bg-[#1E1E24]'
                : 'text-[#DCD8CF] hover:bg-[#1E1E24]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>重置布局</span>
          </button>

          <span className="w-px h-4 bg-[#282830]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => navigate('/explore')}
            title="切换至作品分类总览"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs hover:bg-[#1E1E24] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Grid className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">总览</span>
          </button>
        </div>

        {/* Category Curatorial Essay Modal */}
        {categoryModalId && (() => {
          const cat = getCategoryById(categoryModalId);
          const idx = EXHIBITION_CATEGORIES.findIndex((c) => c.id === cat.id);
          const prevCat =
            EXHIBITION_CATEGORIES[(idx - 1 + EXHIBITION_CATEGORIES.length) % EXHIBITION_CATEGORIES.length];
          const nextCat =
            EXHIBITION_CATEGORIES[(idx + 1) % EXHIBITION_CATEGORIES.length];

          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="category-modal-title"
              onClick={() => setCategoryModalId(null)}
              className="fixed inset-0 z-50 bg-[#050507]/82 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#121216] border border-[#34343E] shadow-[0_28px_80px_rgba(0,0,0,0.92)] text-[#F2EFE9]"
              >
                <div
                  className="h-[3px] w-full"
                  style={{ backgroundColor: cat.accentColor }}
                />

                <div className="p-6 sm:p-8 space-y-6">
                  {/* Modal Header */}
                  <div className="flex items-start justify-between gap-4 border-b border-[#25252D] pb-5">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                        <span style={{ color: cat.accentColor }} className="font-semibold">
                          分类 {cat.code}
                        </span>
                        <span className="text-[#4E4E5A]">·</span>
                        <span className="text-[#98958E] tracking-wider">
                          {cat.englishTitle}
                        </span>
                      </div>
                      <h2
                        id="category-modal-title"
                        className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F2EFE9]"
                      >
                        {cat.code}｜{cat.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCategoryModalId(null)}
                      aria-label="关闭分类导语弹窗"
                      className="w-9 h-9 shrink-0 inline-flex items-center justify-center border border-[#2E2E36] bg-[#18181E] text-[#ABA79F] hover:text-[#F2EFE9] hover:border-[#F2EFE9] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Full 3-Paragraph Curatorial Essay */}
                  <div className="space-y-4 text-[15px] leading-[1.85] text-[#DCD8CF] max-w-[65ch]">
                    {cat.paragraphs.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>

                  {/* Corresponding Artworks Links */}
                  <div className="pt-5 border-t border-[#25252D] space-y-3">
                    <div className="font-mono text-[11px] text-[#98958E] tracking-wider">
                      对应展品 · 点击进入作品详情
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {cat.featuredWorks.map((work) => (
                        <button
                          key={work.artworkId}
                          type="button"
                          onClick={() => {
                            setCategoryModalId(null);
                            navigate(`/artist/${work.artistId}/artwork/${work.artworkId}`);
                          }}
                          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#32323B] bg-[#191920] text-[#F2EFE9] hover:border-[#F2EFE9] transition-colors cursor-pointer"
                        >
                          <span
                            className="w-1.5 h-1.5 inline-block shrink-0"
                            style={{ backgroundColor: cat.accentColor }}
                            aria-hidden="true"
                          />
                          <span>{work.title}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#98958E]" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Modal Footer Navigation */}
                  <div className="pt-5 border-t border-[#25252D] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(prevCat.id);
                          setCategoryModalId(prevCat.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#2C2C34] bg-[#16161B] text-[#CFCBC2] hover:text-[#F2EFE9] hover:border-[#4E4E5A] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{prevCat.code}｜{prevCat.title}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(nextCat.id);
                          setCategoryModalId(nextCat.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#2C2C34] bg-[#16161B] text-[#CFCBC2] hover:text-[#F2EFE9] hover:border-[#4E4E5A] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{nextCat.code}｜{nextCat.title}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(null);
                          setCategoryModalId(null);
                        }}
                        className="px-3 py-1.5 text-xs text-[#98958E] hover:text-[#F2EFE9] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        显示全部星群
                      </button>
                      <button
                        type="button"
                        onClick={() => setCategoryModalId(null)}
                        className="px-4 py-1.5 text-xs font-medium bg-[#F2EFE9] text-[#0C0C0E] hover:bg-[#C86D5B] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        保留高亮并返回图谱
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
}
