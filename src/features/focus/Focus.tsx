import { useEffect, useState } from "react";
export default function Focus() {
  const [duration, setDuration] = useState(25);
  const [remaining, setRemaining] = useState(1500);
  const [end, setEnd] = useState<number | null>(null);
  useEffect(() => {
    if (!end) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(left);
      if (!left) setEnd(null);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [end]);
  return (
    <section className="panel focus">
      <p className="eyebrow">TEK BİR İŞE YER AÇ</p>
      <h2>Şimdi, sadece burada.</h2>
      <p>Bir niyet seç. Bitince kısa bir mola ver.</p>
      <div className="segmented">
        {[25, 50, 90].map((m) => (
          <button
            key={m}
            className={duration === m ? "active" : ""}
            onClick={() => {
              setDuration(m);
              setRemaining(m * 60);
              setEnd(null);
            }}
          >
            {m} dk
          </button>
        ))}
      </div>
      <div className="timer" role="timer" aria-label="Kalan süre">
        {Math.floor(remaining / 60)
          .toString()
          .padStart(2, "0")}
        :{(remaining % 60).toString().padStart(2, "0")}
      </div>
      {remaining === 0 && (
        <p role="status">Odak süren tamamlandı. Dinlenmek için bir an ayır.</p>
      )}
      <button
        className="primary"
        onClick={() => setEnd(end ? null : Date.now() + remaining * 1000)}
        disabled={!remaining}
      >
        {end ? "Duraklat" : "Başlat / sürdür"}
      </button>{" "}
      <button
        onClick={() => {
          setEnd(null);
          setRemaining(duration * 60);
        }}
      >
        Sıfırla
      </button>
    </section>
  );
}
