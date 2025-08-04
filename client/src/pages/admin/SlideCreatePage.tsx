import React, { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { ArrowLeft, Upload, Link2, Image } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function SlideCreatePage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [imageTab, setImageTab] = useState<"upload" | "url" | "preset">("url");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form state
  const [formData, setFormData] = useState({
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
  });

  // Create slide mutation
  const createSlideMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("/api/hero-slides", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-slides"] });
      toast({ title: "Slide created successfully" });
      setLocation("/admin/slider");
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create slide", description: error.message, variant: "destructive" });
    },
  });

  // Handle form input changes
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle file upload using base64 conversion
  const handleFileUpload = React.useCallback(async (file: File) => {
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
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      if (base64) {
        setUploadedImage(base64);
        handleInputChange('imageUrl', base64);
        toast({ title: "Image uploaded successfully" });
      }
    };
    reader.onerror = () => {
      toast({ title: "Failed to upload image", variant: "destructive" });
    };
    reader.readAsDataURL(file);
  }, [toast]);

  // Handle preset image selection
  const handlePresetImage = (imageUrl: string) => {
    setUploadedImage(null);
    handleInputChange('imageUrl', imageUrl);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    
    if (!formData.imageUrl.trim()) {
      toast({ title: "Image is required", variant: "destructive" });
      return;
    }
    
    const slideData = {
      ...formData,
      imageUrl: uploadedImage || formData.imageUrl,
    };
    
    createSlideMutation.mutate(slideData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => setLocation("/admin/slider")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Slider Management
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{t('admin.slider.create', 'Create New Slide')}</h1>
          <p className="text-muted-foreground">Add a new slide to the homepage slider</p>
        </div>
      </div>

      {/* Hidden file input outside the form */}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            handleFileUpload(file);
          }
          // Clear the input
          e.target.value = '';
        }}
        style={{ display: 'none' }}
      />
      
      <Card>
        <CardHeader>
          <CardTitle>Slide Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Enter slide title"
                required
              />
            </div>

            {/* Subtitle */}
            <div className="space-y-2">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input
                id="subtitle"
                value={formData.subtitle}
                onChange={(e) => handleInputChange('subtitle', e.target.value)}
                placeholder="Enter slide subtitle"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Enter slide description"
                rows={4}
              />
            </div>

            {/* Image */}
            <div className="space-y-2">
              <Label>Slide Image *</Label>
              <div className="space-y-4">
                <Tabs value={imageTab} onValueChange={(value) => setImageTab(value as "upload" | "url" | "preset")}>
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
                    <Input
                      value={formData.imageUrl}
                      onChange={(e) => handleInputChange('imageUrl', e.target.value)}
                      placeholder="Enter image URL or @assets/filename.png"
                    />
                  </TabsContent>
                  
                  <TabsContent value="upload" className="space-y-2">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          fileInputRef.current?.click();
                        }}
                        className="cursor-pointer"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <Upload className="h-8 w-8 text-gray-400" />
                          <p className="text-sm font-medium text-gray-700">Choose Image File</p>
                          <p className="text-xs text-gray-500">
                            Upload JPG, PNG, or WebP images (max 5MB)
                          </p>
                        </div>
                      </div>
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

                {/* Image Preview */}
                {(formData.imageUrl || uploadedImage) && (
                  <div className="mt-4">
                    <Label>Preview</Label>
                    <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={uploadedImage || formData.imageUrl}
                        alt="Slide preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Button Text */}
            <div className="space-y-2">
              <Label htmlFor="buttonText">Primary Button Text</Label>
              <Input
                id="buttonText"
                value={formData.buttonText}
                onChange={(e) => handleInputChange('buttonText', e.target.value)}
                placeholder="e.g., Book Now"
              />
            </div>

            {/* Button Link */}
            <div className="space-y-2">
              <Label htmlFor="buttonLink">Primary Button Link</Label>
              <Input
                id="buttonLink"
                value={formData.buttonLink}
                onChange={(e) => handleInputChange('buttonLink', e.target.value)}
                placeholder="e.g., /packages"
              />
            </div>

            {/* Secondary Button Text */}
            <div className="space-y-2">
              <Label htmlFor="secondaryButtonText">Secondary Button Text</Label>
              <Input
                id="secondaryButtonText"
                value={formData.secondaryButtonText}
                onChange={(e) => handleInputChange('secondaryButtonText', e.target.value)}
                placeholder="e.g., Learn More"
              />
            </div>

            {/* Secondary Button Link */}
            <div className="space-y-2">
              <Label htmlFor="secondaryButtonLink">Secondary Button Link</Label>
              <Input
                id="secondaryButtonLink"
                value={formData.secondaryButtonLink}
                onChange={(e) => handleInputChange('secondaryButtonLink', e.target.value)}
                placeholder="e.g., /about"
              />
            </div>

            {/* Order */}
            <div className="space-y-2">
              <Label htmlFor="order">Display Order</Label>
              <Input
                id="order"
                type="number"
                value={formData.order}
                onChange={(e) => handleInputChange('order', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
            </div>

            {/* Active Toggle */}
            <div className="flex items-center space-x-2">
              <Switch
                id="active"
                checked={formData.active}
                onCheckedChange={(checked) => handleInputChange('active', checked)}
              />
              <Label htmlFor="active">Active (visible on website)</Label>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={createSlideMutation.isPending}
              >
                {createSlideMutation.isPending ? "Creating..." : "Create Slide"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/admin/slider")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}