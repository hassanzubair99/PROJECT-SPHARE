"use client";

import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

export interface Project {
  title: string;
  liveLink: string;
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
    "data-ai-hint": string;
  };
}

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  return (
    <Card className="flex flex-col overflow-hidden transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold">{project.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow p-0">
        <div className="relative aspect-video">
          <Image
            src={project.image.src}
            alt={project.image.alt}
            width={project.image.width}
            height={project.image.height}
            className="object-cover"
            data-ai-hint={project.image["data-ai-hint"]}
          />
        </div>
      </CardContent>
      <CardFooter className="p-4 bg-card/50">
        <Button asChild className="w-full">
          <Link href={project.liveLink} target="_blank" rel="noopener noreferrer">
            View Live
            <ExternalLink className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProjectCard;