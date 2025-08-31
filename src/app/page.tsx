import ProjectCard from "@/components/project-card";

const projects = [
  {
    title: "🍳 Recipes App",
    liveLink: "https://recipies-jade.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Recipes App",
      width: 400,
      height: 300,
      "data-ai-hint": "food recipe",
    },
  },
  {
    title: "🛒 E-Commerce Website",
    liveLink: "https://e-commerce-zeta-one-62.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "E-Commerce Website",
      width: 400,
      height: 300,
      "data-ai-hint": "online shopping",
    },
  },
  {
    title: "🌐 Net Speed Checker",
    liveLink: "https://net-speed-checker.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Net Speed Checker",
      width: 400,
      height: 300,
      "data-ai-hint": "internet speed",
    },
  },
  {
    title: "🎵 Spotify Clone",
    liveLink: "https://spotify-clone-hteg.vercel.app/home",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Spotify Clone",
      width: 400,
      height: 300,
      "data-ai-hint": "music player",
    },
  },
  {
    title: "✅ Animated To-Do List",
    liveLink: "https://todolist-animated.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Animated To-Do List",
      width: 400,
      height: 300,
      "data-ai-hint": "task list",
    },
  },
  {
    title: "🎓 Kidz Knowledge Learning App",
    liveLink: "https://kidz-knowledge.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Kidz Knowledge Learning App",
      width: 400,
      height: 300,
      "data-ai-hint": "kids learning",
    },
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-2">
            My Projects
          </h1>
          <p className="text-lg text-muted-foreground">
            A collection of my recent work.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <ProjectCard key={index} project={project} />
          ))}
        </div>
      </div>
    </main>
  );
}
