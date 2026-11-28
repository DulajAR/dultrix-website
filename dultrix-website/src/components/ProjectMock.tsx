import type { Project } from "@/data/projects";

function Block({ className, d }: { className: string; d: number }) {
  return <span className={`mock-block ${className}`} style={{ "--d": d } as React.CSSProperties} />;
}

export function Mock({ type }: { type: Project["mock"] }) {
  if (type === "store") {
    return (
      <div className="mock mock-store">
        <Block className="m-bar" d={0} />
        <Block className="m-pill m-green" d={1} />
        {Array.from({ length: 6 }, (_, i) => (
          <span className="m-product" key={i}>
            <Block className="m-img" d={2 + i} />
            <Block className="m-line" d={3 + i} />
            <Block className="m-line m-short" d={4 + i} />
          </span>
        ))}
      </div>
    );
  }
  if (type === "school") {
    const filled = [0, 3, 6, 7, 10, 13, 15, 18];
    const accent = [6, 15];
    return (
      <div className="mock mock-school">
        <span className="m-side">
          {Array.from({ length: 5 }, (_, i) => (
            <Block className={`m-line${i === 1 ? " m-green" : ""}`} d={i} key={i} />
          ))}
        </span>
        <span className="m-grid">
          {Array.from({ length: 20 }, (_, i) => (
            <Block
              key={i}
              className={`m-cell${filled.includes(i) ? " m-filled" : ""}${accent.includes(i) ? " m-green" : ""}`}
              d={2 + (i % 5) + Math.floor(i / 5)}
            />
          ))}
        </span>
      </div>
    );
  }
  return (
    <div className="mock mock-chat">
      <Block className="m-bubble m-in" d={0} />
      <Block className="m-bubble m-out m-green" d={2} />
      <Block className="m-bubble m-in m-tall" d={4} />
      <Block className="m-bubble m-out m-green m-short" d={6} />
      <Block className="m-bubble m-in" d={7} />
      <span className="m-input">
        <Block className="m-field" d={8} />
        <Block className="m-send m-green" d={9} />
      </span>
    </div>
  );
}
