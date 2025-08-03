import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertCircle,
  Loader2,
  Plus,
  Trash,
  Save,
  Package,
  Globe,
  Calendar,
  DollarSign,
  Users,
  Star,
  MapPin,
  Image as ImageIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Schema for package form validation
const packageFormSchema = z.object({
  // Basic Information
  title: z.string().min(1, "Title is required"),
  titleAr: z.string().optional(),
  shortDescription: z.string().optional(),
  shortDescriptionAr: z.string().optional(),
  overview: z.string().optional(),
  overviewAr: z.string().optional(),
  
  // Pricing
  price: z.number().min(0, "Price must be positive"),
  discountedPrice: z.number().optional(),
  currency: z.string().default("EGP"),
  
  // Duration & Travel
  duration: z.number().min(1, "Duration must be at least 1"),
  durationType: z.string().default("days"),
  
  // Location
  destinationId: z.number().optional(),
  countryId: z.number().optional(),
  cityId: z.number().optional(),
  
  // Features
  featured: z.boolean().default(false),
  type: z.string().default("package"),
  
  // Ratings
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().min(0).optional(),
  
  // Images
  imageUrl: z.string().optional(),
  galleryUrls: z.array(z.string()).optional(),
  
  // Policies
  cancellationPolicy: z.string().optional(),
  childrenPolicy: z.string().optional(),
  termsAndConditions: z.string().optional(),
  customText: z.string().optional(),
  
  // Arabic Policies
  cancellationPolicyAr: z.string().optional(),
  childrenPolicyAr: z.string().optional(),
  termsAndConditionsAr: z.string().optional(),
  customTextAr: z.string().optional(),
  
  // Travel Details
  adultCount: z.number().min(1).default(2),
  childrenCount: z.number().min(0).default(0),
  infantCount: z.number().min(0).default(0),
  maxGroupSize: z.number().min(1).default(15),
  language: z.string().default("english"),
  
  // Timing
  bestTimeToVisit: z.string().optional(),
  bestTimeToVisitAr: z.string().optional(),
  
  // Features Arrays
  includedFeatures: z.array(z.string()).optional(),
  excludedFeatures: z.array(z.string()).optional(),
  includedFeaturesAr: z.array(z.string()).optional(),
  excludedFeaturesAr: z.array(z.string()).optional(),
});

type PackageFormValues = z.infer<typeof packageFormSchema>;

interface PackageCreatorFormProps {
  packageId?: string;
  onSuccess?: () => void;
}

export function SimplePackageFormNew({
  packageId,
  onSuccess,
}: PackageCreatorFormProps) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(!!packageId);
  const [activeTab, setActiveTab] = useState("basic");

  // Form setup
  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: {
      title: "",
      titleAr: "",
      shortDescription: "",
      shortDescriptionAr: "",
      overview: "",
      overviewAr: "",
      price: 0,
      discountedPrice: 0,
      currency: "EGP",
      duration: 1,
      durationType: "days",
      featured: false,
      type: "package",
      rating: 0,
      reviewCount: 0,
      imageUrl: "",
      galleryUrls: [],
      cancellationPolicy: "",
      childrenPolicy: "",
      termsAndConditions: "",
      customText: "",
      cancellationPolicyAr: "",
      childrenPolicyAr: "",
      termsAndConditionsAr: "",
      customTextAr: "",
      adultCount: 2,
      childrenCount: 0,
      infantCount: 0,
      maxGroupSize: 15,
      language: "english",
      bestTimeToVisit: "",
      bestTimeToVisitAr: "",
      includedFeatures: [],
      excludedFeatures: [],
      includedFeaturesAr: [],
      excludedFeaturesAr: [],
    },
  });

  // Fetch package data if editing
  const { data: packageData, isLoading: isLoadingPackage } = useQuery({
    queryKey: ["package", packageId],
    queryFn: async () => {
      if (!packageId) return null;
      const response = await fetch(`/api-admin/packages/${packageId}`);
      if (!response.ok) throw new Error("Failed to fetch package");
      return response.json();
    },
    enabled: !!packageId,
  });

  // Load package data into form
  useEffect(() => {
    if (packageData) {
      form.reset(packageData);
    }
  }, [packageData, form]);

  // Create package mutation
  const createPackageMutation = useMutation({
    mutationFn: async (data: PackageFormValues) => {
      const response = await fetch("/api-admin/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create package");
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Success!",
        description: "Package created successfully",
      });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update package mutation
  const updatePackageMutation = useMutation({
    mutationFn: async (data: PackageFormValues) => {
      const response = await fetch(`/api-admin/packages/${packageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update package");
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Success!",
        description: "Package updated successfully",
      });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  const onSubmit = (data: PackageFormValues) => {
    if (isEditing) {
      updatePackageMutation.mutate(data);
    } else {
      createPackageMutation.mutate(data);
    }
  };

  // Loading state
  if (isLoadingPackage) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading package...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Package className="h-8 w-8" />
          {isEditing ? "Edit Package" : "Create New Package"}
        </h1>
        <p className="text-muted-foreground mt-2">
          {isEditing 
            ? "Update package information and settings" 
            : "Fill in the details to create a new package"
          }
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="pricing">Pricing</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="policies">Policies</TabsTrigger>
            </TabsList>

            {/* Basic Information Tab */}
            <TabsContent value="basic" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title (English)</FormLabel>
                          <FormControl>
                            <Input placeholder="Package title" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="titleAr"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title (Arabic)</FormLabel>
                          <FormControl>
                            <Input placeholder="عنوان الحزمة" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="shortDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Short Description (English)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Brief description of the package"
                              className="min-h-[80px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="shortDescriptionAr"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Short Description (Arabic)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="وصف مختصر للحزمة"
                              className="min-h-[80px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="overview"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Overview (English)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Detailed overview of the package"
                            className="min-h-[120px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="overviewAr"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Overview (Arabic)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="نظرة عامة مفصلة للحزمة"
                            className="min-h-[120px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Duration</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="3"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="durationType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Duration Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select duration type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="days">Days</SelectItem>
                              <SelectItem value="hours">Hours</SelectItem>
                              <SelectItem value="weeks">Weeks</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Package Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select package type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="package">Package</SelectItem>
                              <SelectItem value="tour">Tour</SelectItem>
                              <SelectItem value="excursion">Excursion</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <FormField
                      control={form.control}
                      name="featured"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Featured Package</FormLabel>
                            <FormDescription>
                              Mark this package as featured to highlight it
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Pricing Tab */}
            <TabsContent value="pricing" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Pricing Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Base Price</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="1000"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="discountedPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Discounted Price</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="800"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="EGP">EGP</SelectItem>
                              <SelectItem value="USD">USD</SelectItem>
                              <SelectItem value="EUR">EUR</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="rating"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rating</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0"
                              max="5"
                              step="0.1"
                              placeholder="4.5"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="reviewCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Review Count</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0"
                              placeholder="50"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Details Tab */}
            <TabsContent value="details" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Travel Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <FormField
                      control={form.control}
                      name="adultCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Adults</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1"
                              placeholder="2"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="childrenCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Children</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0"
                              placeholder="0"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="infantCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Infants</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0"
                              placeholder="0"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="maxGroupSize"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Group Size</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1"
                              placeholder="15"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="language"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Language</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select language" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="english">English</SelectItem>
                              <SelectItem value="arabic">Arabic</SelectItem>
                              <SelectItem value="french">French</SelectItem>
                              <SelectItem value="german">German</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="imageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Main Image URL</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="https://example.com/image.jpg"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="bestTimeToVisit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Best Time to Visit (English)</FormLabel>
                          <FormControl>
                            <Input placeholder="Spring and Fall" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="bestTimeToVisitAr"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Best Time to Visit (Arabic)</FormLabel>
                          <FormControl>
                            <Input placeholder="الربيع والخريف" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Policies Tab */}
            <TabsContent value="policies" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    Policies & Terms
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="cancellationPolicy"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cancellation Policy (English)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Free cancellation up to 24 hours before departure"
                              className="min-h-[100px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="cancellationPolicyAr"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cancellation Policy (Arabic)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="إلغاء مجاني حتى 24 ساعة قبل المغادرة"
                              className="min-h-[100px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="childrenPolicy"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Children Policy (English)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Children under 12 get 50% discount"
                              className="min-h-[100px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="childrenPolicyAr"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Children Policy (Arabic)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="الأطفال تحت 12 سنة يحصلون على خصم 50%"
                              className="min-h-[100px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="termsAndConditions"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Terms & Conditions (English)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Standard terms and conditions apply"
                              className="min-h-[100px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="termsAndConditionsAr"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Terms & Conditions (Arabic)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="تطبق الشروط والأحكام القياسية"
                              className="min-h-[100px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="customText"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Custom Text (English)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Special offer for early booking"
                              className="min-h-[100px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="customTextAr"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Custom Text (Arabic)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="عرض خاص للحجز المبكر"
                              className="min-h-[100px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
            >
              Reset
            </Button>
            <Button
              type="submit"
              disabled={createPackageMutation.isPending || updatePackageMutation.isPending}
              className="min-w-[120px]"
            >
              {(createPackageMutation.isPending || updatePackageMutation.isPending) ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {isEditing ? "Update Package" : "Create Package"}
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
} 