import { useQuery } from '@tanstack/react-query';
import { ENGINE_VERSION } from '@hu-gioi/engine';
import { Link, Route, Routes } from 'react-router-dom';

interface Health {
  ok: boolean;
  service: string;
  engine: number;
  db: 'ok' | 'not-configured' | 'error';
  now: string;
}

const dbLabel: Record<Health['db'], string> = {
  ok: 'Đã kết nối',
  'not-configured': 'Chưa cấu hình',
  error: 'Mất kết nối'
};

function useHealth() {
  return useQuery<Health>({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await fetch('/api/health');
      if (!response.ok) throw new Error(`API trả về ${response.status}`);
      return response.json() as Promise<Health>;
    }
  });
}

function Home() {
  const health = useHealth();
  const apiLabel = health.isPending ? 'Đang kiểm tra…' : health.isError ? 'Không phản hồi' : 'Đang chạy';
  const db = health.data?.db;

  return (
    <main className="shell">
      <header className="masthead">
        <p className="eyebrow">Dạ Nguyệt Tiên Các · v2</p>
        <h1>Hư Giới</h1>
        <p className="lede">
          Nền tảng TypeScript mới: React cho giao diện, Fastify cho API, engine thuần dùng chung
          và nội dung có schema. Bản cũ vẫn chạy độc lập trong lúc chuyển đổi.
        </p>
      </header>

      <section className="panel" aria-labelledby="status-title">
        <div className="panel-head">
          <h2 id="status-title">Trạng thái nền tảng</h2>
          <span
            className={`status-dot ${health.isError ? 'is-bad' : health.isSuccess ? 'is-ok' : ''}`}
            aria-hidden="true"
          />
        </div>

        <dl className="status" aria-live="polite">
          <div>
            <dt>Engine</dt>
            <dd>v{ENGINE_VERSION}</dd>
          </div>
          <div>
            <dt>API</dt>
            <dd>{apiLabel}</dd>
          </div>
          <div>
            <dt>Postgres</dt>
            <dd>{db ? dbLabel[db] : 'Đang kiểm tra…'}</dd>
          </div>
        </dl>

        <p className="hint">
          Chạy <code>pnpm dev</code> để mở web tại <code>127.0.0.1:5173</code> và API tại{' '}
          <code>127.0.0.1:8787</code>.
        </p>
      </section>

      <nav className="links" aria-label="Điều hướng">
        <Link to="/stack">Xem stack đã chọn</Link>
      </nav>
    </main>
  );
}

function Stack() {
  return (
    <main className="shell">
      <header className="masthead">
        <p className="eyebrow">Giai đoạn 0 · scaffold</p>
        <h1>Stack</h1>
        <p className="lede">
          Monorepo TypeScript, client React + Vite, API Fastify + Postgres, engine thuần và content
          có schema. PixiJS chỉ dành cho lớp battle/VFX khi cần.
        </p>
      </header>

      <section className="panel">
        <div className="panel-head">
          <h2>Thành phần</h2>
        </div>
        <ul className="stack-list">
          <li>
            <strong>apps/web</strong>
            <span>React 19, Vite, React Router, TanStack Query, Zustand</span>
          </li>
          <li>
            <strong>apps/api</strong>
            <span>Fastify 5, Zod, Postgres, JWT Supabase</span>
          </li>
          <li>
            <strong>packages/engine</strong>
            <span>Luật game thuần, deterministic, dùng chung client + server</span>
          </li>
          <li>
            <strong>packages/content</strong>
            <span>Schema nội dung, validate trong CI, có version</span>
          </li>
        </ul>
      </section>

      <nav className="links" aria-label="Điều hướng">
        <Link to="/">Quay lại</Link>
      </nav>
    </main>
  );
}

function NotFound() {
  return (
    <main className="shell">
      <header className="masthead">
        <p className="eyebrow">404</p>
        <h1>Lạc đường</h1>
        <p className="lede">Trang này chưa tồn tại trong bản v2.</p>
      </header>
      <nav className="links" aria-label="Điều hướng">
        <Link to="/">Về trang chủ</Link>
      </nav>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/stack" element={<Stack />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
