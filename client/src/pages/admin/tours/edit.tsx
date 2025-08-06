import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { queryClient } from "@/lib/queryClient";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
} from "@/components/ui/breadcrumb";
import {
  FormRequiredFieldsNote,
  FormValidationAlert,
} from "@/components/dashboard/FormValidationAlert";
import {
  Home,
  Map,
  ArrowLeft,
  Loader2,
  Clock,
  Plus,
  X,
  Languages,
  MapPin,
} from "lucide-react";
import { ImageUploader } from '@/components/ui/image-uploader';

const formSchema = z.object({
  name: z.string().min(3, "Tour name must be at least 3 characters"),
  title: z.string().optional(),
  description: z.string().min(20, "Description must be at least 20 characters"),
  destinationId: z.string().min(1, "Please select a destination"),
  categoryId: z.string().optional(),
  duration: z.string().min(1, "Duration is required"),
  durationType: z.enum(["days", "hours", "Days", "Hours"]).default("days"),
  price: z.string().min(1, "Price is required"),
  currency: z.string().default("EGP"),
  discountedPrice: z.string().optional(),
  adultPrice: z.string().optional(),
  childPrice: z.string().optional(),
  infantPrice: z.string().optional(),
  maxCapacity: z.string().optional(),
  maxGroupSize: z.string().optional(),
  numPassengers: z.string().optional(),
  itinerary: z.string().optional(),
  included: z.array(z.string()).default([]),
  excluded: z.array(z.string()).default([]),
  imageUrl: z.string().optional(),
  galleryUrls: z.array(z.string()).default([]),
  active: z.boolean().default(true),
  featured: z.boolean().default(false),
  tripType: z.string().optional(),
  rating: z.string().optional(),
  reviewCount: z.string().optional(),
  nameAr: z.string().optional(),
  descriptionAr: z.string().optional(),
  itineraryAr: z.string().optional(),
  includedAr: z.array(z.string()).default([]),
  excludedAr: z.array(z.string()).default([]),
  hasArabicVersion: z.boolean().default(false),
});

type TourFormValues = z.infer<typeof formSchema>;

export default function EditTour() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("basic");
  
  // Modern state for images
  const [mainImage, setMainImage] = useState<string>("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  
  // Included/Excluded items
  const [includedItems, setIncludedItems] = useState<string[]>([]);
  const [excludedItems, setExcludedItems] = useState<string[]>([]);
  const [includedItemsAr, setIncludedItemsAr] = useState<string[]>([]);
  const [excludedItemsAr, setExcludedItemsAr] = useState<string[]>([]);

  const form = useForm<TourFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      title: "",
      description: "",
      destinationId: "",
      categoryId: "",
      duration: "",
      durationType: "days",
      price: "",
      currency: "EGP",
      discountedPrice: "",
      adultPrice: "",
      childPrice: "",
      infantPrice: "",
      maxCapacity: "",
      maxGroupSize: "",
      numPassengers: "",
      itinerary: "",
      included: [],
      excluded: [],
      imageUrl: "",
      galleryUrls: [],
      active: true,
      featured: false,
      tripType: "",
      rating: "",
      reviewCount: "",
      nameAr: "",
      descriptionAr: "",
      itineraryAr: "",
      includedAr: [],
      excludedAr: [],
      hasArabicVersion: false,
    },
  });

  // Fetch tour data
  const { data: tour, isLoading: tourLoading } = useQuery({
    queryKey: ["/api/admin/tours", id],
    queryFn: async () => {
      const response = await fetch(`/api/admin/tours/${id}`);
      if (!response.ok) throw new Error("Failed to fetch tour");
      return response.json();
    },
    enabled: !!id,
  });

  // Fetch destinations
  const destinationsQuery = useQuery({
    queryKey: ["/api/destinations"],
    queryFn: () => fetch("/api/destinations").then((res) => res.json()),
  });

  // Fetch tour categories
  const tourCategoriesQuery = useQuery({
    queryKey: ["/api/tour-categories"],
    queryFn: async () => {
      const response = await fetch("/api/tour-categories");
      if (!response.ok) throw new Error("Failed to fetch tour categories");
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  // Update tour mutation
  const updateTourMutation = useMutation({
    mutationFn: async (data: TourFormValues) => {
      const tourData = {
        ...data,
        title: data.name,
        tour_name: data.name,
        destinationId: parseInt(data.destinationId),
        duration: parseInt(data.duration),
        duration_type: data.durationType,
        price: Math.round(parseFloat(data.price) * 100),
        maxCapacity: data.maxCapacity && data.maxCapacity.trim() ? parseInt(data.maxCapacity) : undefined,
        numPassengers: data.numPassengers && data.numPassengers.trim() ? parseInt(data.numPassengers) : undefined,
        discountedPrice: data.discountedPrice && data.discountedPrice.trim() ? Math.round(parseFloat(data.discountedPrice) * 100) : undefined,
        discounted_price: data.discountedPrice && data.discountedPrice.trim() ? Math.round(parseFloat(data.discountedPrice) * 100) : undefined,
        adultPrice: data.adultPrice && data.adultPrice.trim() ? Math.round(parseFloat(data.adultPrice) * 100) : undefined,
        childPrice: data.childPrice && data.childPrice.trim() ? Math.round(parseFloat(data.childPrice) * 100) : undefined,
        infantPrice: data.infantPrice && data.infantPrice.trim() ? Math.round(parseFloat(data.infantPrice) * 100) : undefined,
        maxGroupSize: data.maxGroupSize && data.maxGroupSize.trim() ? parseInt(data.maxGroupSize) : undefined,
        max_group_size: data.maxGroupSize && data.maxGroupSize.trim() ? parseInt(data.maxGroupSize) : undefined,
        rating: data.rating && data.rating.trim() ? parseFloat(data.rating) : undefined,
        reviewCount: data.reviewCount && data.reviewCount.trim() ? parseInt(data.reviewCount) : undefined,
        review_count: data.reviewCount && data.reviewCount.trim() ? parseInt(data.reviewCount) : undefined,
        categoryId: data.categoryId && data.categoryId.trim() ? parseInt(data.categoryId) : undefined,
        category_id: data.categoryId && data.categoryId.trim() ? parseInt(data.categoryId) : undefined,
        included: includedItems,
        excluded: excludedItems,
        includedAr: includedItemsAr,
        excludedAr: excludedItemsAr,
        imageUrl: mainImage,
        image_url: mainImage,
        galleryUrls: galleryImages,
        gallery_urls: galleryImages,
        itinerary: data.itinerary || null,
        tripType: data.tripType || null,
        trip_type: data.tripType || null,
        hasArabicVersion: data.hasArabicVersion || !!(data.nameAr || data.descriptionAr || data.itineraryAr),
        has_arabic_version: data.hasArabicVersion || !!(data.nameAr || data.descriptionAr || data.itineraryAr),
        // These are typically handled by the backend, but included for completeness
        updated_by: undefined, // Will be set by backend
      };
      
      const response = await fetch(`/api/admin/tours/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tourData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw error;
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t('tour.update_success', 'Success'),
        description: t('tour.update_success_message', 'Tour updated successfully'),
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tours"] });
      setLocation("/admin/tours");
    },
    onError: (error: any) => {
      toast({
        title: t('tour.update_error', 'Error updating tour'),
        description: error?.message || t('tour.update_error_message', 'Failed to update tour'),
        variant: "destructive",
      });
    },
  });

  // Load tour data into form when fetched
  useEffect(() => {
    if (tour) {
      // Parse array fields
      const parseArrayField = (field: any) => {
        if (Array.isArray(field)) return field;
        if (typeof field === 'string') {
          try {
            return JSON.parse(field);
          } catch {
            return field.split(',').map((item: string) => item.trim()).filter(Boolean);
          }
        }
        return [];
      };

      const included = parseArrayField(tour.included);
      const excluded = parseArrayField(tour.excluded);
      const includedAr = parseArrayField(tour.includedAr);
      const excludedAr = parseArrayField(tour.excludedAr);
      const galleryUrls = parseArrayField(tour.galleryUrls || tour.gallery);

      // Set state
      setIncludedItems(included);
      setExcludedItems(excluded);
      setIncludedItemsAr(includedAr);
      setExcludedItemsAr(excludedAr);
      setMainImage(tour.imageUrl || tour.image_url || '');
      setGalleryImages(galleryUrls);

      // Reset form with tour data
      form.reset({
        name: tour.name || "",
        title: tour.title || tour.name || "",
        description: tour.description || "",
        destinationId: (tour.destination_id || tour.destinationId || "").toString(),
        categoryId: (tour.category_id || tour.categoryId || "").toString(),
        duration: (tour.duration || "").toString(),
        durationType: tour.duration_type || tour.durationType || "days",
        price: tour.price ? (tour.price / 100).toString() : "",
        currency: tour.currency || "EGP",
        discountedPrice: tour.discounted_price ? (tour.discounted_price / 100).toString() : "",
        adultPrice: tour.adult_price ? (tour.adult_price / 100).toString() : "",
        childPrice: tour.child_price ? (tour.child_price / 100).toString() : "",
        infantPrice: tour.infant_price ? (tour.infant_price / 100).toString() : "",
        maxCapacity: (tour.max_capacity || tour.maxCapacity || "").toString(),
        maxGroupSize: (tour.max_group_size || tour.maxGroupSize || "").toString(),
        numPassengers: (tour.num_passengers || tour.numPassengers || "").toString(),
        itinerary: tour.itinerary || "",
        included: included,
        excluded: excluded,
        imageUrl: tour.imageUrl || tour.image_url || "",
        galleryUrls: galleryUrls,
        active: tour.active ?? true,
        featured: tour.featured || false,
        tripType: tour.trip_type || tour.tripType || "",
        rating: (tour.rating || "").toString(),
        reviewCount: (tour.review_count || tour.reviewCount || "").toString(),
        nameAr: tour.nameAr || tour.name_ar || "",
        descriptionAr: tour.descriptionAr || tour.description_ar || "",
        itineraryAr: tour.itineraryAr || tour.itinerary_ar || "",
        includedAr: includedAr,
        excludedAr: excludedAr,
        hasArabicVersion: !!(tour.nameAr || tour.descriptionAr || tour.itineraryAr || tour.name_ar || tour.description_ar || tour.itinerary_ar),
      });
    }
  }, [tour, form]);

  // Included/Excluded item handlers
  const addIncludedItem = (item: string) => {
    if (item.trim() && !includedItems.includes(item.trim())) setIncludedItems([...includedItems, item.trim()]);
  };
  const removeIncludedItem = (index: number) => setIncludedItems(includedItems.filter((_, i) => i !== index));
  const addExcludedItem = (item: string) => {
    if (item.trim() && !excludedItems.includes(item.trim())) setExcludedItems([...excludedItems, item.trim()]);
  };
  const removeExcludedItem = (index: number) => setExcludedItems(excludedItems.filter((_, i) => i !== index));
  const addIncludedItemAr = (item: string) => {
    if (item.trim() && !includedItemsAr.includes(item.trim())) setIncludedItemsAr([...includedItemsAr, item.trim()]);
  };
  const removeIncludedItemAr = (index: number) => setIncludedItemsAr(includedItemsAr.filter((_, i) => i !== index));
  const addExcludedItemAr = (item: string) => {
    if (item.trim() && !excludedItemsAr.includes(item.trim())) setExcludedItemsAr([...excludedItemsAr, item.trim()]);
  };
  const removeExcludedItemAr = (index: number) => setExcludedItemsAr(excludedItemsAr.filter((_, i) => i !== index));

  // Submit handler
  const onSubmit = async (data: TourFormValues) => {
    try {
      updateTourMutation.mutate(data);
    } catch (error) {
      toast({
        title: t('tour.update_error', 'Error'),
        description: t('tour.update_error_message', 'Failed to update tour. Please try again.'),
        variant: "destructive",
      });
    }
  };

  if (tourLoading) {
    return (
      <DashboardLayout location={location.toString()}>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout location={location.toString()}>
      <div className="mb-6">
        <Breadcrumb>
          <BreadcrumbItem>
            <BreadcrumbLink href="/admin" className="flex items-center gap-1">
              <Home size={16} />
              <span>{t('dashboard', 'Dashboard')}</span>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink href="/admin/tours" className="flex items-center gap-1">
              <Map size={16} />
              <span>{t('tour.tours', 'Tours')}</span>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <span>{t('tour.edit_tour', 'Edit Tour')}</span>
          </BreadcrumbItem>
        </Breadcrumb>
      </div>
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-zinc-800">{t('tour.edit_title', 'Edit Tour')}</h1>
          <Button variant="outline" className="gap-1" onClick={() => setLocation("/admin/tours")}>
            <ArrowLeft size={16} />
            <span>{t('tour.back_to_tours', 'Back to Tours')}</span>
          </Button>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormRequiredFieldsNote />
            {updateTourMutation.isError && (
              <FormValidationAlert
                status="error"
                title={t('tour.update_failed', 'Tour Update Failed')}
                message={updateTourMutation.error?.message || t('tour.update_failed_message', 'An error occurred while updating the tour.')}
                className="mb-6"
              />
            )}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="basic">{t('tour.basic_info', 'Basic Info')}</TabsTrigger>
                <TabsTrigger value="pricing">{t('tour.pricing', 'Pricing')}</TabsTrigger>
                <TabsTrigger value="details">{t('tour.details', 'Details')}</TabsTrigger>
                <TabsTrigger value="images">{t('tour.images', 'Images')}</TabsTrigger>
                <TabsTrigger value="content">{t('tour.content', 'Content')}</TabsTrigger>
                <TabsTrigger value="arabic">{t('tour.arabic_version', 'Arabic Version')}</TabsTrigger>
              </TabsList>
              
              {/* Basic Info Tab */}
              <TabsContent value="basic" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      {t('tour.basic_information', 'Basic Information')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('tour.tour_name', 'Tour Name')} *</FormLabel>
                            <FormControl>
                              <Input placeholder={t('tour.enter_tour_name', 'Enter tour name')} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="destinationId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('tour.destination', 'Destination')} *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t('tour.select_destination', 'Select destination')} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {destinationsQuery.data?.map((destination: any) => (
                                  <SelectItem key={destination.id} value={destination.id.toString()}>
                                    {destination.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="categoryId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('tour.category', 'Category')}</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value || ""}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t('tour.select_category', 'Select category')} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {tourCategoriesQuery.data?.map((category: any) => (
                                  <SelectItem key={category.id} value={category.id.toString()}>
                                    {category.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('tour.description', 'Description')} *</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder={t('tour.enter_description', 'Enter detailed tour description')}
                              className="min-h-32"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex items-center space-x-6">
                      <FormField
                        control={form.control}
                        name="active"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                            <FormControl>
                              <Switch checked={field.value} onCheckedChange={field.onChange} />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>{t('tour.active', 'Active')}</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="featured"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                            <FormControl>
                              <Switch checked={field.value} onCheckedChange={field.onChange} />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>{t('tour.featured', 'Featured')}</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Images Tab */}
              <TabsContent value="images" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="h-5 w-5" />
                      {t('tour.images_media', 'Images & Media')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <ImageUploader
                      mainImage={mainImage}
                      gallery={galleryImages}
                      onMainImageChange={(url) => {
                        setMainImage(url);
                        form.setValue('imageUrl', url);
                      }}
                      onGalleryChange={(urls) => {
                        setGalleryImages(urls);
                        form.setValue('galleryUrls', urls);
                      }}
                      disabled={updateTourMutation.isPending}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

                             {/* Pricing Tab */}
               <TabsContent value="pricing" className="space-y-6">
                 <Card>
                   <CardHeader>
                     <CardTitle className="flex items-center gap-2">
                       <Clock className="h-5 w-5" />
                       {t('tour.pricing', 'Pricing')}
                     </CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                       <FormField
                         control={form.control}
                         name="price"
                         render={({ field }) => (
                           <FormItem>
                             <FormLabel>{t('tour.price', 'Price (EGP)')} *</FormLabel>
                             <FormControl>
                               <Input
                                 type="number"
                                 min="0"
                                 step="0.01"
                                 placeholder={t('tour.enter_price', 'Enter price')}
                                 {...field}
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
                             <FormLabel>{t('tour.discounted_price', 'Discounted Price (EGP)')}</FormLabel>
                             <FormControl>
                               <Input
                                 type="number"
                                 min="0"
                                 step="0.01"
                                 placeholder={t('tour.enter_discounted_price', 'Enter discounted price')}
                                 {...field}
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
                             <FormLabel>{t('tour.currency', 'Currency')}</FormLabel>
                             <Select onValueChange={field.onChange} value={field.value}>
                               <FormControl>
                                 <SelectTrigger>
                                   <SelectValue placeholder={t('tour.select_currency', 'Select currency')} />
                                 </SelectTrigger>
                               </FormControl>
                               <SelectContent>
                                 <SelectItem value="EGP">{t('tour.egp', 'EGP')}</SelectItem>
                                 <SelectItem value="USD">{t('tour.usd', 'USD')}</SelectItem>
                                 <SelectItem value="EUR">{t('tour.eur', 'EUR')}</SelectItem>
                               </SelectContent>
                             </Select>
                             <FormMessage />
                           </FormItem>
                         )}
                       />
                     </div>

                     <div className="flex gap-4">
                       <FormField
                         control={form.control}
                         name="duration"
                         render={({ field }) => (
                           <FormItem className="flex-1">
                             <FormLabel>{t('tour.duration', 'Duration')} *</FormLabel>
                             <FormControl>
                               <Input
                                 type="number"
                                 min="1"
                                 placeholder={t('tour.enter_duration', 'Enter duration')}
                                 {...field}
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
                           <FormItem className="w-32">
                             <FormLabel>{t('tour.duration_type', 'Type')}</FormLabel>
                             <Select onValueChange={field.onChange} value={field.value}>
                               <FormControl>
                                 <SelectTrigger>
                                   <SelectValue />
                                 </SelectTrigger>
                               </FormControl>
                               <SelectContent>
                                 <SelectItem value="days">{t('tour.days', 'Days')}</SelectItem>
                                 <SelectItem value="hours">{t('tour.hours', 'Hours')}</SelectItem>
                               </SelectContent>
                             </Select>
                             <FormMessage />
                           </FormItem>
                         )}
                       />
                       <FormField
                         control={form.control}
                         name="tripType"
                         render={({ field }) => (
                           <FormItem className="flex-1">
                             <FormLabel>{t('tour.trip_type', 'Trip Type')}</FormLabel>
                             <FormControl>
                               <Input
                                 placeholder={t('tour.enter_trip_type', 'e.g., Private, Group')}
                                 {...field}
                               />
                             </FormControl>
                             <FormMessage />
                           </FormItem>
                         )}
                       />
                     </div>
                     
                     <Separator className="my-6" />
                     
                     {/* Individual Pricing Rules */}
                     <div className="space-y-4">
                       <div className="flex items-center gap-2">
                         <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                         <h4 className="text-lg font-semibold text-gray-800">
                           {t('tour.individual_pricing_rules', 'Individual Pricing Rules')}
                         </h4>
                       </div>
                       <p className="text-sm text-gray-600 mb-4">
                         {t('tour.set_specific_prices', 'Set specific prices for different traveler types. Leave empty to use the regular price for all.')}
                       </p>
                       
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <FormField
                           control={form.control}
                           name="adultPrice"
                           render={({ field }) => (
                             <FormItem>
                               <FormLabel>{t('tour.adult_price', 'Adult Price')}</FormLabel>
                               <FormControl>
                                 <Input
                                   type="number"
                                   min="0"
                                   step="0.01"
                                   placeholder={t('tour.enter_adult_price', 'Enter adult price')}
                                   {...field}
                                 />
                               </FormControl>
                               <FormMessage />
                             </FormItem>
                           )}
                         />

                         <FormField
                           control={form.control}
                           name="childPrice"
                           render={({ field }) => (
                             <FormItem>
                               <FormLabel>{t('tour.child_price', 'Child Price')}</FormLabel>
                               <FormControl>
                                 <Input
                                   type="number"
                                   min="0"
                                   step="0.01"
                                   placeholder={t('tour.enter_child_price', 'Enter child price')}
                                   {...field}
                                 />
                               </FormControl>
                               <FormMessage />
                             </FormItem>
                           )}
                         />

                         <FormField
                           control={form.control}
                           name="infantPrice"
                           render={({ field }) => (
                             <FormItem>
                               <FormLabel>{t('tour.infant_price', 'Infant Price')}</FormLabel>
                               <FormControl>
                                 <Input
                                   type="number"
                                   min="0"
                                   step="0.01"
                                   placeholder={t('tour.enter_infant_price', 'Enter infant price')}
                                   {...field}
                                 />
                               </FormControl>
                               <FormMessage />
                             </FormItem>
                           )}
                         />
                       </div>
                     </div>
                   </CardContent>
                 </Card>
               </TabsContent>

              {/* Details Tab */}
              <TabsContent value="details" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      {t('tour.capacity_details', 'Capacity & Details')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="maxCapacity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('tour.max_capacity', 'Maximum Capacity')}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                placeholder={t('tour.enter_max_capacity', 'Enter max capacity')}
                                {...field}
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
                            <FormLabel>{t('tour.max_group_size', 'Max Group Size')}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                placeholder={t('tour.enter_max_group_size', 'Enter max group size')}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="numPassengers"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('tour.number_of_passengers', 'Number of Passengers')}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                placeholder={t('tour.enter_number_of_passengers', 'Enter number of passengers')}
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
                        name="rating"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('tour.rating', 'Rating (0-5)')}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                max="5"
                                step="0.1"
                                placeholder={t('tour.enter_rating', 'Enter rating')}
                                {...field}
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
                            <FormLabel>{t('tour.review_count', 'Review Count')}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                placeholder={t('tour.enter_review_count', 'Enter review count')}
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

              {/* Content Tab */}
              <TabsContent value="content" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      {t('tour.itinerary_inclusions', 'Itinerary & Inclusions')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="itinerary"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('tour.itinerary', 'Itinerary')}</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder={t('tour.enter_detailed_itinerary', 'Enter detailed itinerary')}
                              className="min-h-32"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label className="text-sm font-medium">{t('tour.included_items', 'Included Items')}</Label>
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Input
                              placeholder={t('tour.add_included_item', 'Add included item')}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  addIncludedItem(target.value);
                                  target.value = "";
                                }
                              }}
                            />
                            <Button
                              type="button"
                              size="sm"
                              onClick={(e) => {
                                const input = (e.target as HTMLElement)
                                  .previousElementSibling as HTMLInputElement;
                                addIncludedItem(input.value);
                                input.value = "";
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {includedItems.map((item, index) => (
                              <Badge
                                key={index}
                                variant="secondary"
                                className="gap-1"
                              >
                                {item}
                                <X
                                  className="h-3 w-3 cursor-pointer"
                                  onClick={() => removeIncludedItem(index)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">{t('tour.excluded_items', 'Excluded Items')}</Label>
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Input
                              placeholder={t('tour.add_excluded_item', 'Add excluded item')}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  const target = e.target as HTMLInputElement;
                                  addExcludedItem(target.value);
                                  target.value = "";
                                }
                              }}
                            />
                            <Button
                              type="button"
                              size="sm"
                              onClick={(e) => {
                                const input = (e.target as HTMLElement)
                                  .previousElementSibling as HTMLInputElement;
                                addExcludedItem(input.value);
                                input.value = "";
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {excludedItems.map((item, index) => (
                              <Badge
                                key={index}
                                variant="outline"
                                className="gap-1"
                              >
                                {item}
                                <X
                                  className="h-3 w-3 cursor-pointer"
                                  onClick={() => removeExcludedItem(index)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Arabic Version Tab */}
              <TabsContent value="arabic" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Languages className="h-5 w-5" />
                      {t('tour.arabic_version', 'Arabic Version')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="hasArabicVersion"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>{t('tour.enable_arabic_version', 'Enable Arabic Version')}</FormLabel>
                            <FormDescription>{t('tour.create_arabic_version', 'Create an Arabic version of this tour')}</FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                    {form.watch("hasArabicVersion") && (
                      <div className="space-y-4 pt-4 border-t">
                        <FormField
                          control={form.control}
                          name="nameAr"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('tour.tour_name_arabic', 'Tour Name (Arabic)')}</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder={t('tour.enter_tour_name_arabic', 'أدخل اسم الجولة')}
                                  dir="rtl"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="descriptionAr"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('tour.description_arabic', 'Description (Arabic)')}</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder={t('tour.enter_description_arabic', 'أدخل وصف الجولة')}
                                  className="min-h-32"
                                  dir="rtl"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="itineraryAr"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('tour.itinerary_arabic', 'Itinerary (Arabic)')}</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder={t('tour.enter_itinerary_arabic', 'أدخل برنامج الجولة')}
                                  className="min-h-32"
                                  dir="rtl"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <Label className="text-sm font-medium">{t('tour.included_items_arabic', 'العناصر المشمولة')}</Label>
                            <div className="space-y-2">
                              <div className="flex gap-2">
                                <Input
                                  placeholder={t('tour.add_included_item_arabic', 'أضف عنصر مشمول')}
                                  dir="rtl"
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      const target =
                                        e.target as HTMLInputElement;
                                      addIncludedItemAr(target.value);
                                      target.value = "";
                                    }
                                  }}
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={(e) => {
                                    const input = (e.target as HTMLElement)
                                      .previousElementSibling as HTMLInputElement;
                                    addIncludedItemAr(input.value);
                                    input.value = "";
                                  }}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {includedItemsAr.map((item, index) => (
                                  <Badge
                                    key={index}
                                    variant="secondary"
                                    className="gap-1"
                                  >
                                    {item}
                                    <X
                                      className="h-3 w-3 cursor-pointer"
                                      onClick={() =>
                                        removeIncludedItemAr(index)
                                      }
                                    />
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div>
                            <Label className="text-sm font-medium">{t('tour.excluded_items_arabic', 'العناصر غير المشمولة')}</Label>
                            <div className="space-y-2">
                              <div className="flex gap-2">
                                <Input
                                  placeholder={t('tour.add_excluded_item_arabic', 'أضف عنصر غير مشمول')}
                                  dir="rtl"
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      const target =
                                        e.target as HTMLInputElement;
                                      addExcludedItemAr(target.value);
                                      target.value = "";
                                    }
                                  }}
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={(e) => {
                                    const input = (e.target as HTMLElement)
                                      .previousElementSibling as HTMLInputElement;
                                    addExcludedItemAr(input.value);
                                    input.value = "";
                                  }}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {excludedItemsAr.map((item, index) => (
                                  <Badge
                                    key={index}
                                    variant="outline"
                                    className="gap-1"
                                  >
                                    {item}
                                    <X
                                      className="h-3 w-3 cursor-pointer"
                                      onClick={() =>
                                        removeExcludedItemAr(index)
                                      }
                                    />
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
            <Separator />
            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => setLocation("/admin/tours")}>
                {t('tour.cancel', 'Cancel')}
              </Button>
              <Button type="submit" disabled={updateTourMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
                {updateTourMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('tour.updating', 'Updating Tour...')}
                  </>
                ) : (
                  t('tour.update', 'Update Tour')
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </DashboardLayout>
  );
}