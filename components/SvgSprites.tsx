/* Icon symbols used by the "How I build" nodes, and the arrow marker
   used by the architecture diagrams. */
export default function SvgSprites() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <symbol id="i-search" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </symbol>
        <symbol id="i-pen" viewBox="0 0 24 24">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
        </symbol>
        <symbol id="i-code" viewBox="0 0 24 24">
          <path d="m8 6-6 6 6 6M16 6l6 6-6 6" />
        </symbol>
        <symbol id="i-spark" viewBox="0 0 24 24">
          <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
        </symbol>
        <symbol id="i-check" viewBox="0 0 24 24">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </symbol>
        <symbol id="i-rocket" viewBox="0 0 24 24">
          <path d="M5 19c1-3 3-5 3-5M12 15l-3-3a20 20 0 0 1 10-9c0 4-2 8-7 12z" />
          <path d="M9 12H5l2-4h5M12 15v4l4-2v-5" />
        </symbol>
        <marker
          id="arch-arrow"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 8 4 0 8z" fill="#0D9488" />
        </marker>
      </defs>
    </svg>
  );
}
