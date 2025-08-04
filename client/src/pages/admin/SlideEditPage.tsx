import React, { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { ArrowLeft, Upload, Link2, Image } from "lucide-react";
import { HeroSlide, insertHeroSlideSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function SlideEditPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { id } = useParams();
  const [imageTab, setImageTab] = useState<"upload" | "url">("url");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form setup
  const form = useForm({
    resolver: zodResolver(insertHeroSlideSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      description: "",
      imageUrl: "",
      buttonText: "",
      buttonLink: "",
      secondaryButtonText: "",
      secondaryButtonLink: "",
      order: 0,
      active: true,
    },
  });

  // Fetch slide data
  const { data: slide, isLoading } = useQuery<HeroSlide>({
    queryKey: ["/api/hero-slides", id],
    queryFn: async () => {
      const response = await fetch(`/api/hero-slides/${id}`);
      if (!response.ok) throw new Error("Failed to fetch slide");
      return response.json();
    },
    enabled: !!id,
  });

  // Update form when slide data loads
  React.useEffect(() => {
    if (slide) {
      form.reset({
        title: slide.title,
        subtitle: slide.subtitle || "",
        description: slide.description || "",
        imageUrl: slide.imageUrl,
        buttonText: slide.buttonText || "",
        buttonLink: slide.buttonLink || "",
        secondaryButtonText: slide.secondaryButtonText || "",
        secondaryButtonLink: slide.secondaryButtonLink || "",
        order: slide.order || 0,
        active: slide.active ?? true,
      });
    }
  }, [slide, form]);

  // Update slide mutation
  const updateSlideMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest(`/api/hero-slides/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-slides"] });
      toast({ title: "Slide updated successfully" });
      setLocation("/admin/slider");
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update slide", description: error.message, variant: "destructive" });
    },
  });

  // Handle file upload using base64 conversion
  const handleFileUpload = async (file: File) => {
    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({ title: "Please select an image file", variant: "destructive" });
        return;
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "Image too large. Please select a file under 5MB", variant: "destructive" });
        return;
      }
      
      // Convert file to base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result) {
            resolve(reader.result as string);
          } else {
            reject(new Error('Failed to read file'));
          }
        };
        reader.onerror = () => reject(new Error('File reading error'));
        reader.readAsDataURL(file);
      });
      
      setUploadedImage(base64);
      form.setValue('imageUrl', base64, { shouldValidate: true, shouldDirty: true });
      toast({ title: "Image uploaded successfully" });
    } catch (error) {
      console.error('File upload error:', error);
      toast({ title: "Failed to upload image", variant: "destructive" });
    }
  };

  // Handle preset image selection
  const handlePresetImage = (imageUrl: string) => {
    form.setValue('imageUrl', imageUrl);
    setUploadedImage(imageUrl);
  };

  const onSubmit = (data: any) => {
    updateSlideMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setLocation("/admin/slider")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Slider Management
          </Button>
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-96 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!slide) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setLocation("/admin/slider")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Slider Management
          </Button>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">Slide not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => setLocation("/admin/slider")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Slider Management
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{t('admin.slider.edit', 'Edit Slide')}</h1>
          <p className="text-muted-foreground">Update slide information</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Slide Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                form.handleSubmit(onSubmit)(e);
              }} 
              className="space-y-6"
            >
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter slide title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="subtitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subtitle</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter slide subtitle" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Enter slide description" rows={4} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slide Image *</FormLabel>
                    <div className="space-y-4">
                      <Tabs value={imageTab} onValueChange={(value) => setImageTab(value as "upload" | "url")}>
                        <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="url" className="flex items-center gap-2">
                            <Link2 className="h-4 w-4" />
                            URL
                          </TabsTrigger>
                          <TabsTrigger value="upload" className="flex items-center gap-2">
                            <Upload className="h-4 w-4" />
                            Upload
                          </TabsTrigger>
                          <TabsTrigger value="preset" className="flex items-center gap-2">
                            <Image className="h-4 w-4" />
                            Gallery
                          </TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="url" className="space-y-2">
                          <FormControl>
                            <Input placeholder="Enter image URL or @assets/filename.png" {...field} />
                          </FormControl>
                        </TabsContent>
                        
                        <TabsContent value="upload" className="space-y-2">
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                            <input
                              type="file"
                              accept="image/*"
                              ref={fileInputRef}
                              onChange={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleFileUpload(file);
                                }
                                // Clear the input so the same file can be selected again
                                if (e.target) {
                                  e.target.value = '';
                                }
                              }}
                              className="hidden"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                fileInputRef.current?.click();
                              }}
                              className="flex items-center gap-2"
                            >
                              <Upload className="h-4 w-4" />
                              Choose Image File
                            </Button>
                            <p className="text-sm text-gray-500 mt-2">
                              Upload JPG, PNG, or WebP images (max 5MB)
                            </p>
                          </div>
                        </TabsContent>
                        
                        <TabsContent value="preset" className="space-y-2">
                          <div className="grid grid-cols-2 gap-4">
                            <div 
                              className="border rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handlePresetImage("@assets/image_1749538801049.png")}
                            >
                              <div className="aspect-video bg-gradient-to-r from-blue-500 to-purple-600 rounded mb-2"></div>
                              <p className="text-sm text-center">New Desert Scene</p>
                            </div>
                            <div 
                              className="border rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handlePresetImage("@assets/image_1749021857355.png")}
                            >
                              <div className="aspect-video bg-gradient-to-r from-amber-500 to-orange-600 rounded mb-2"></div>
                              <p className="text-sm text-center">Middle East Adventure</p>
                            </div>
                            <div 
                              className="border rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handlePresetImage("@assets/image_1748956434230.png")}
                            >
                              <div className="aspect-video bg-gradient-to-r from-green-500 to-teal-600 rounded mb-2"></div>
                              <p className="text-sm text-center">Cultural Heritage</p>
                            </div>
                            <div 
                              className="border rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handlePresetImage("@assets/image_1748956880136.png")}
                            >
                              <div className="aspect-video bg-gradient-to-r from-red-500 to-pink-600 rounded mb-2"></div>
                              <p className="text-sm text-center">Ancient Wonders</p>
                            </div>
                          </div>
                        </TabsContent>
                      </Tabs>
                      
                      {field.value && (
                        <div className="mt-4">
                          <p className="text-sm text-gray-600 mb-2">Preview:</p>
                          <div className="relative aspect-video w-full max-w-lg border rounded-lg overflow-hidden">
                            {field.value.startsWith('@assets/') ? (
                              <div className="w-full h-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white">
                                <p className="text-sm">Asset: {field.value.split('/').pop()}</p>
                              </div>
                            ) : (
                              <img 
                                src={field.value} 
                                alt="Preview" 
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="buttonText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Button Text</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Explore Destinations" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="buttonLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Button Link</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., /destinations" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="secondaryButtonText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Secondary Button Text</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., View Special Offers" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="secondaryButtonLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Secondary Button Link</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., /packages" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="order"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Display Order</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min="0" 
                          placeholder="0" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="active"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-3 pt-6">
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel>Active (visible on homepage)</FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end space-x-4 pt-6">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setLocation("/admin/slider")}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateSlideMutation.isPending}
                >
                  {updateSlideMutation.isPending ? "Updating..." : "Update Slide"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}