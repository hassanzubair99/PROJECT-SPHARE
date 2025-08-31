import ProjectSphere from "@/components/project-sphere";

const projects = [
  {
    title: "Resume Builder",
    liveLink: "https://i.ibb.co/p95QcnV/Screenshot-2025-08-07-233900.png",
    image: {
      src: "https://i.ibb.co/p95QcnV/Screenshot-2025-08-07-233900.png",
      alt: "Resume Builder",
      width: 400,
      height: 300,
      "data-ai-hint": "resume builder",
    },
  },
  {
    title: "BANDAGE - E-COMMERCE",
    liveLink: "https://i.ibb.co/rGb7ScP7/Screenshot-2025-08-07-211807.png",
    image: {
      src: "https://i.ibb.co/rGb7ScP7/Screenshot-2025-08-07-211807.png",
      alt: "BANDAGE - E-COMMERCE",
      width: 400,
      height: 300,
      "data-ai-hint": "ecommerce website",
    },
  },
  {
    title: "Crimson Stream",
    liveLink: "https://i.ibb.co/kV0ptXhV/Screenshot-2025-08-08-022936.png",
    image: {
      src: "https://i.ibb.co/kV0ptXhV/Screenshot-2025-08-08-022936.png",
      alt: "Crimson Stream",
      width: 400,
      height: 300,
      "data-ai-hint": "streaming service",
    },
  },
  {
    title: "Guardian Angle",
    liveLink: "https://i.ibb.co/93b9PdYy/Screenshot-2025-08-08-150238.png",
    image: {
      src: "https://i.ibb.co/93b9PdYy/Screenshot-2025-08-08-150238.png",
      alt: "Guardian Angle",
      width: 400,
      height: 300,
      "data-ai-hint": "security app",
    },
  },
  {
    title: "TaskCraft 3D",
    liveLink: "https://i.ibb.co/M5P7DvHh/Screenshot-2025-08-28-180916.png",
    image: {
      src: "https://i.ibb.co/M5P7DvHh/Screenshot-2025-08-28-180916.png",
      alt: "TaskCraft 3D",
      width: 400,
      height: 300,
      "data-ai-hint": "task manager",
    },
  },
  {
    title: "Culinaria",
    liveLink: "https://i.ibb.co/Hpk2fDDv/Screenshot-2025-08-28-190508.png",
    image: {
      src: "https://i.ibb.co/Hpk2fDDv/Screenshot-2025-08-28-190508.png",
      alt: "Culinaria",
      width: 400,
      height: 300,
      "data-ai-hint": "recipe app",
    },
  },
  {
    title: "Kidz Knowledge",
    liveLink: "https://i.ibb.co/SDgj43Dj/Screenshot-2025-08-28-190805.png",
    image: {
      src: "https://i.ibb.co/SDgj43Dj/Screenshot-2025-08-28-190805.png",
      alt: "Kidz Knowledge",
      width: 400,
      height: 300,
      "data-ai-hint": "kids learning",
    },
  },
  {
    title: "E-commerce Platform",
    liveLink: "https://i.ibb.co/0RgdNqmf/Screenshot-2025-08-29-175921.png",
    image: {
      src: "https://i.ibb.co/0RgdNqmf/Screenshot-2025-08-29-175921.png",
      alt: "E-commerce Platform",
      width: 400,
      height: 300,
      "data-ai-hint": "online store",
    },
  },
  {
    title: "Net Speed Checker",
    liveLink: "https://i.ibb.co/r2L0rdBj/Screenshot-2025-08-29-180144.png",
    image: {
      src: "https://i.ibb.co/r2L0rdBj/Screenshot-2025-08-29-180144.png",
      alt: "Net Speed Checker",
      width: 400,
      height: 300,
      "data-ai-hint": "internet speed",
    },
  },
  {
    title: "Spotify Clone",
    liveLink: "https://i.ibb.co/d4wcyKfG/Screenshot-2025-08-29-180414.png",
    image: {
      src: "https://i.ibb.co/d4wcyKfG/Screenshot-2025-08-29-180414.png",
      alt: "Spotify Clone",
      width: 400,
      height: 300,
      "data-ai-hint": "music player",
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
            An interactive showcase of my work.
          </p>
        </div>
        <div className="w-full h-[600px]">
          <ProjectSphere projects={projects} />
        </div>
      </div>
    </main>
  );
}