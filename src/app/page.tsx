"use client";

import { useState } from "react";
import ProjectSphere from "@/components/project-sphere";
import { Project } from "@/components/project-card";
import PixelatedText from "@/components/pixelated-text";
import ThemeChanger from "@/components/theme-changer";

const projects: Project[] = [
  {
    title: "Culinaria (Recipes App)",
    liveLink: "https://recipies-jade.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Culinaria (Recipes App)",
      width: 400,
      height: 300,
      "data-ai-hint": "recipe app",
    },
  },
  {
    title: "Kidz Knowledge",
    liveLink: "https://kidz-knowledge.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Kidz Knowledge",
      width: 400,
      height: 300,
      "data-ai-hint": "kids learning",
    },
  },
  {
    title: "E-Commerce Platform",
    liveLink: "https://e-commerce-zeta-one-62.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "E-Commerce Platform",
      width: 400,
      height: 300,
      "data-ai-hint": "online store",
    },
  },
  {
    title: "Net Speed Checker",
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
    title: "Spotify Clone",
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
    title: "Animated To-Do List",
    liveLink: "https://todolist-animated.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Animated To-Do List",
      width: 400,
      height: 300,
      "data-ai-hint": "todo list",
    },
  },
  {
    title: "Snake Game",
    liveLink: "https://snake-game-one-beta-99.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Snake Game",
      width: 400,
      height: 300,
      "data-ai-hint": "snake game",
    },
  },
  {
    title: "Prompt Mastering",
    liveLink: "https://prompt-mastering.vercel.app/",
    image: {
      src: "https://picsum.photos/400/300",
      alt: "Prompt Mastering",
      width: 400,
      height: 300,
      "data-ai-hint": "ai prompt",
    },
  },
];

export default function Home() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <ThemeChanger />
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12 h-20">
          <PixelatedText
            text={activeProject ? activeProject.title : "My Portfolio"}
            className="text-4xl md:text-5xl font-bold text-primary mb-2"
          />
          <p className="text-lg text-muted-foreground">
            An interactive showcase of my work.
          </p>
        </div>
        <div className="w-full h-[600px]">
          <ProjectSphere projects={projects} onActiveProjectChange={setActiveProject} />
        </div>
      </div>
    </main>
  );
}
