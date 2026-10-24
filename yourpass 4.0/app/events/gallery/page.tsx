"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Share2, Heart, X } from "lucide-react";
import Link from "next/link";

const eventPhotos = [
  {
    id: 1,
    src: "/image video/welove.jpg",
    alt: "WeLoveYa Festival",
    title: "WeLoveYa Festival",
    date: "15 Mars 2024",
    location: "Cotonou",
  },
  {
    id: 2,
    src: "/image video/eatdrink.jpeg",
    alt: "Eat & Drink Festival",
    title: "Eat & Drink Festival",
    date: "20 Avril 2024",
    location: "Porto-Novo",
  },
  {
    id: 3,
    src: "/image video/vodun.jpeg",
    alt: "Vodun Days",
    title: "Vodun Days",
    date: "10 Janvier 2024",
    location: "Ouidah",
  },
  {
    id: 4,
    src: "/image video/vodun1.jpeg",
    alt: "Arts Festival Benin",
    title: "Arts Festival Benin",
    date: "25 Mai 2024",
    location: "Cotonou",
  },
  {
    id: 5,
    src: "/image video/welove.jpg",
    alt: "WeLoveYa Festival - Concert",
    title: "WeLoveYa Festival - Concert",
    date: "15 Mars 2024",
    location: "Cotonou",
  },
  {
    id: 6,
    src: "/image video/eatdrink.jpeg",
    alt: "Eat & Drink - Food",
    title: "Eat & Drink - Food",
    date: "20 Avril 2024",
    location: "Porto-Novo",
  },
  {
    id: 7,
    src: "/image video/vodun.jpeg",
    alt: "Vodun Days - Cérémonie",
    title: "Vodun Days - Cérémonie",
    date: "10 Janvier 2024",
    location: "Ouidah",
  },
  {
    id: 8,
    src: "/image video/vodun1.jpeg",
    alt: "Arts Festival - Exposition",
    title: "Arts Festival - Exposition",
    date: "25 Mai 2024",
    location: "Cotonou",
  },
];

export default function EventsGalleryPage() {
  const [selectedPhoto, setSelectedPhoto] = React.useState<typeof eventPhotos[0] | null>(null);

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <section className="relative h-[400px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-primary/10 to-background" />
        <div className="container mx-auto px-4 h-full flex items-center relative z-10">
          <div>
            <Link href="/events" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux événements
            </Link>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Galerie Photos</h1>
            <p className="text-xl text-muted-foreground max-w-2xl">
              Découvrez les moments inoubliables de nos événements
            </p>
          </div>
        </div>
      </section>

      {/* Photo Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {eventPhotos.map((photo) => (
              <div
                key={photo.id}
                className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={() => setSelectedPhoto(photo)}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <h3 className="font-semibold text-lg mb-1">{photo.title}</h3>
                  <p className="text-sm text-white/80">{photo.date}</p>
                  <p className="text-sm text-white/80">{photo.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-white/80 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedPhoto(null);
            }}
          >
            <X className="h-8 w-8" />
          </button>
          
          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.alt}
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg shadow-2xl"
            />
            
            <div className="mt-4 text-center text-white">
              <h2 className="text-2xl font-bold mb-2">{selectedPhoto.title}</h2>
              <p className="text-white/80">{selectedPhoto.date} • {selectedPhoto.location}</p>
              
              <div className="flex justify-center gap-4 mt-6">
                <Button variant="outline" size="sm" className="text-white border-white hover:bg-white/10">
                  <Heart className="h-4 w-4 mr-2" />
                  Favoris
                </Button>
                <Button variant="outline" size="sm" className="text-white border-white hover:bg-white/10">
                  <Download className="h-4 w-4 mr-2" />
                  Télécharger
                </Button>
                <Button variant="outline" size="sm" className="text-white border-white hover:bg-white/10">
                  <Share2 className="h-4 w-4 mr-2" />
                  Partager
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
