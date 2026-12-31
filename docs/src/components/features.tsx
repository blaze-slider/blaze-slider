interface Feature {
  title: string;
  description: string;
}

/** What the library does well, one after another. */
export function Features({ features }: { features: Feature[] }) {
  return (
    <div className="flex flex-col gap-6 text-pretty">
      {features.map(({ title, description }) => (
        <div key={title}>
          <h2 className="text-foreground mb-1 font-medium">{title}</h2>
          <p className="leading-normal">{description}</p>
        </div>
      ))}
    </div>
  );
}
