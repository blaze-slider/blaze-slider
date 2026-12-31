import { cases } from './cases';

export default function Tests() {
  return (
    <>
      <h1 className="text-foreground text-2xl font-medium tracking-tight">
        Page load tests
      </h1>
      <p className="mt-3 mb-6 text-pretty">
        Each link loads a fresh page. Watch the slides as the status changes
        from Server HTML to Hydrated. Disable JavaScript to inspect the first
        frame on its own.
      </p>
      <ul className="divide-y border-y">
        {cases.map(({ slug, title, description }) => (
          <li key={slug}>
            <a href={`/test/${slug}`} className="group block py-3">
              <div className="text-foreground flex items-center justify-between font-medium group-hover:underline">
                {title}
                <span aria-hidden="true">→</span>
              </div>
              <p className="text-pretty">{description}</p>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
