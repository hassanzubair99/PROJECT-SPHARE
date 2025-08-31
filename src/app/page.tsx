import SphereWeaver from "@/components/sphere-weaver";

export default function Home() {
  return (
    <main className="flex h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="flex w-full max-w-4xl flex-col items-center gap-6">
        <div className="text-center">
            <h1 className="font-headline text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl md:text-6xl">
            Sphere Weaver
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">
            An interactive 3D particle sphere. Drag to rotate, or use the controls to customize the animation.
            </p>
        </div>
        <SphereWeaver />
      </div>
    </main>
  );
}
