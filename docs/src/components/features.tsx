interface Feature {
  title: string;
  description: string;
}

/** What the library does well, one after another. */
export function Features({ features }: { features: Feature[] }) {
  return (
    <div className="flex flex-col gap-8 sm:gap-9">
      {features.map(({ title, description }) => (
        <div key={title}>
          <h2 className="text-foreground mb-1.5 leading-snug font-medium text-balance">
            {title}
          </h2>
          <p className="leading-normal text-pretty">{description}</p>
        </div>
      ))}
    </div>
  );
}
