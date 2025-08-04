import React from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { Plus, Edit, Trash2, MoveUp, MoveDown, Image, Eye, EyeOff } from "lucide-react";
import { HeroSlide } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function SliderManagement() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Fetch slides
  const { data: slides = [], isLoading } = useQuery<HeroSlide[]>({
    queryKey: ["/api/hero-slides"],
  });

  // Delete slide mutation
  const deleteSlideMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/hero-slides/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-slides"] });
      toast({ title: "Slide deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete slide", description: error.message, variant: "destructive" });
    },
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, active }: { id: number; active: boolean }) => {
      return await apiRequest(`/api/hero-slides/${id}`, {
        method: "PUT",
        body: JSON.stringify({ active }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-slides"] });
      toast({ title: "Slide status updated" });
    },
  });

  // Reorder slides
  const reorderMutation = useMutation({
    mutationFn: async ({ id, newOrder }: { id: number; newOrder: number }) => {
      return await apiRequest(`/api/hero-slides/${id}`, {
        method: "PUT",
        body: JSON.stringify({ order: newOrder }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-slides"] });
      toast({ title: "Slide order updated" });
    },
  });

  const handleEdit = (slide: HeroSlide) => {
    setLocation(`/admin/slider/edit/${slide.id}`);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this slide?")) {
      deleteSlideMutation.mutate(id);
    }
  };

  const handleReorder = (id: number, direction: "up" | "down") => {
    const slide = slides.find(s => s.id === id);
    if (!slide) return;

    const newOrder = direction === "up" ? (slide.order || 0) - 1 : (slide.order || 0) + 1;
    reorderMutation.mutate({ id, newOrder });
  };

  const sortedSlides = [...slides].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t('admin.slider.title', 'Slider Management')}</h1>
          <p className="text-muted-foreground">{t('admin.slider.description', 'Manage homepage slider images and content')}</p>
        </div>
        <Button onClick={() => setLocation('/admin/slider/create')}>
          <Plus className="mr-2 h-4 w-4" />
          {t('admin.slider.create', 'Add Slide')}
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {sortedSlides.map((slide, index) => (
            <Card key={slide.id} className={!slide.active ? "opacity-60" : ""}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-24 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {slide.imageUrl ? (
                      <img 
                        src={slide.imageUrl} 
                        alt={slide.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <Image className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {slide.title}
                        </h3>
                        {slide.subtitle && (
                          <p className="text-sm text-gray-600 mt-1">{slide.subtitle}</p>
                        )}
                        {slide.description && (
                          <p className="text-sm text-gray-500 mt-2 line-clamp-2">{slide.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-3">
                          <Badge variant={slide.active ? "default" : "secondary"}>
                            {slide.active ? (
                              <>
                                <Eye className="mr-1 h-3 w-3" />
                                Active
                              </>
                            ) : (
                              <>
                                <EyeOff className="mr-1 h-3 w-3" />
                                Inactive
                              </>
                            )}
                          </Badge>
                          <Badge variant="outline">Order: {slide.order || 0}</Badge>
                          {slide.buttonText && (
                            <Badge variant="outline">Button: {slide.buttonText}</Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => reorderMutation.mutate({ id: slide.id, newOrder: (slide.order || 0) - 1 })}
                          disabled={index === 0}
                        >
                          <MoveUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => reorderMutation.mutate({ id: slide.id, newOrder: (slide.order || 0) + 1 })}
                          disabled={index === sortedSlides.length - 1}
                        >
                          <MoveDown className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleActiveMutation.mutate({ id: slide.id, active: !slide.active })}
                        >
                          {slide.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(slide)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(slide.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {sortedSlides.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Image className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No slides yet</h3>
                <p className="text-gray-500 mb-4">Get started by creating your first slide for the homepage slider.</p>
                <Button onClick={() => setLocation('/admin/slider/create')}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create First Slide
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}