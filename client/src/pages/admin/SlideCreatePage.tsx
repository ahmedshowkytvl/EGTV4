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
import { ArrowLeft, Upload, Link2, Image, CheckCircle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface SlideFormData {
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  description: string;
  descriptionAr: string;
  imageUrl: string;
  buttonText: string;
  buttonTextAr: string;
  buttonLink: string;
  secondaryButtonText: string;
  secondaryButtonTextAr: string;
  secondaryButtonLink: string;
  order: number;
  active: boolean;
}

export default function SlideCreatePage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form state with proper TypeScript typing
  const [formData, setFormData] = useState<SlideFormData>({
    title: "",
    titleAr: "",
    subtitle: "",
    subtitleAr: "",
    description: "",
    descriptionAr: "",
    imageUrl: "",
    buttonText: "",
    buttonTextAr: "",
    buttonLink: "",
    secondaryButtonText: "",
    secondaryButtonTextAr: "",
    secondaryButtonLink: "",
    order: 0,
    active: true,
  });

  // UI state
  const [imageTab, setImageTab] = useState<"url" | "upload" | "gallery">("url");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");

  // Create slide mutation
  const createSlideMutation = useMutation({
    mutationFn: async (data: SlideFormData) => {
      return await apiRequest("/api/hero-slides", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-slides"] });
      toast({ 
        title: t('admin.slider.form.success_title', 'تم إنشاء السلايد بنجاح'), 
        description: t('admin.slider.form.success_desc', 'تم إضافة السلايد الجديد إلى الموقع') 
      });
      setLocation("/admin/slider");
    },
    onError: (error: Error) => {
      toast({ 
        title: t('admin.slider.form.error_title', 'فشل في إنشاء السلايد'), 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });

  // Handle input changes with type safety
  const updateFormField = <K extends keyof SlideFormData>(
    field: K, 
    value: SlideFormData[K]
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Enhanced file upload with progress tracking
  const handleFileUpload = async (file: File) => {
    // Validation
    if (!file.type.startsWith('image/')) {
      toast({ 
        title: "نوع الملف غير صحيح", 
        description: "يرجى اختيار ملف صورة (JPG, PNG, WebP)", 
        variant: "destructive" 
      });
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast({ 
        title: "حجم الملف كبير جداً", 
        description: "يرجى اختيار صورة أقل من 5 ميجابايت", 
        variant: "destructive" 
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress("جاري تحويل الصورة...");

    try {
      const reader = new FileReader();
      
      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(`جاري التحميل: ${Math.round(percentComplete)}%`);
        }
      };

      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        if (base64) {
          updateFormField('imageUrl', base64);
          setUploadProgress("تم التحميل بنجاح");
          toast({ 
            title: "تم رفع الصورة بنجاح", 
            description: "يمكنك الآن معاينة الصورة أدناه" 
          });
          
          // Switch to preview after successful upload
          setTimeout(() => {
            setIsUploading(false);
            setUploadProgress("");
          }, 1000);
        }
      };

      reader.onerror = () => {
        setIsUploading(false);
        setUploadProgress("");
        toast({ 
          title: "فشل في رفع الصورة", 
          description: "حدث خطأ أثناء معالجة الصورة", 
          variant: "destructive" 
        });
      };

      reader.readAsDataURL(file);
    } catch (error) {
      setIsUploading(false);
      setUploadProgress("");
      toast({ 
        title: "فشل في رفع الصورة", 
        description: "حدث خطأ غير متوقع", 
        variant: "destructive" 
      });
    }
  };

  // Handle preset image selection
  const selectPresetImage = (imageUrl: string) => {
    updateFormField('imageUrl', imageUrl);
    toast({ title: "تم اختيار الصورة من المعرض" });
  };

  // Form validation
  const validateForm = (): boolean => {
    if (!formData.title.trim() && !formData.titleAr.trim()) {
      toast({ 
        title: t('admin.slider.form.validation.title_required', 'العنوان مطلوب'), 
        description: t('admin.slider.form.validation.title_required_desc', 'يرجى إدخال العنوان باللغة العربية أو الإنجليزية على الأقل'),
        variant: "destructive" 
      });
      return false;
    }
    
    if (!formData.imageUrl.trim()) {
      toast({ 
        title: t('admin.slider.form.validation.image_required', 'الصورة مطلوبة'), 
        description: t('admin.slider.form.validation.image_required_desc', 'يرجى اختيار صورة للسلايد'),
        variant: "destructive" 
      });
      return false;
    }
    
    return true;
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    createSlideMutation.mutate(formData);
  };

  // Preset images gallery
  const presetImages = [
    {
      url: "@assets/image_1749538801049.png",
      name: "مناظر صحراوية جديدة",
      gradient: "from-blue-500 to-purple-600"
    },
    {
      url: "@assets/image_1749021857355.png", 
      name: "مغامرات الشرق الأوسط",
      gradient: "from-amber-500 to-orange-600"
    },
    {
      url: "@assets/image_1748956434230.png",
      name: "التراث الثقافي",
      gradient: "from-green-500 to-teal-600"
    },
    {
      url: "@assets/image_1748956880136.png",
      name: "العجائب القديمة", 
      gradient: "from-red-500 to-pink-600"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-6 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/admin/slider")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              {t('admin.slider.back_to_management', 'العودة لإدارة السلايدر')}
            </Button>
          </div>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-gray-900">{t('admin.slider.create.title', 'إنشاء سلايد جديد')}</h1>
            <p className="text-gray-600 mt-1">{t('admin.slider.create.subtitle', 'أضف سلايد جديد لعرض الشرائح الرئيسي')}</p>
          </div>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              handleFileUpload(file);
            }
            e.target.value = '';
          }}
          className="hidden"
        />

        {/* Main Form */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <CardTitle className="text-xl">{t('admin.slider.form.title', 'تفاصيل السلايد')}</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Language Tabs for Content */}
              <Tabs defaultValue="arabic" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="arabic">{t('admin.language.arabic', 'العربية')}</TabsTrigger>
                  <TabsTrigger value="english">{t('admin.language.english', 'English')}</TabsTrigger>
                </TabsList>
                
                {/* Arabic Content */}
                <TabsContent value="arabic" className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="titleAr" className="text-sm font-medium">
                        {t('admin.slider.form.title_ar', 'العنوان الرئيسي (عربي)')} *
                      </Label>
                      <Input
                        id="titleAr"
                        value={formData.titleAr}
                        onChange={(e) => updateFormField('titleAr', e.target.value)}
                        placeholder={t('admin.slider.form.title_ar_placeholder', 'أدخل العنوان الرئيسي باللغة العربية')}
                        className="text-right"
                        dir="rtl"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subtitleAr" className="text-sm font-medium">
                        {t('admin.slider.form.subtitle_ar', 'العنوان الفرعي (عربي)')}
                      </Label>
                      <Input
                        id="subtitleAr"
                        value={formData.subtitleAr}
                        onChange={(e) => updateFormField('subtitleAr', e.target.value)}
                        placeholder={t('admin.slider.form.subtitle_ar_placeholder', 'أدخل العنوان الفرعي باللغة العربية')}
                        className="text-right"
                        dir="rtl"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="descriptionAr" className="text-sm font-medium">
                      {t('admin.slider.form.description_ar', 'الوصف (عربي)')}
                    </Label>
                    <Textarea
                      id="descriptionAr"
                      value={formData.descriptionAr}
                      onChange={(e) => updateFormField('descriptionAr', e.target.value)}
                      placeholder={t('admin.slider.form.description_ar_placeholder', 'أدخل وصف مفصل للسلايد باللغة العربية')}
                      className="text-right min-h-[100px]"
                      dir="rtl"
                      rows={4}
                    />
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="buttonTextAr" className="text-sm font-medium">
                        {t('admin.slider.form.button_text_ar', 'نص الزر الرئيسي (عربي)')}
                      </Label>
                      <Input
                        id="buttonTextAr"
                        value={formData.buttonTextAr}
                        onChange={(e) => updateFormField('buttonTextAr', e.target.value)}
                        placeholder={t('admin.slider.form.button_text_ar_placeholder', 'مثل: استكشف الآن')}
                        className="text-right"
                        dir="rtl"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="secondaryButtonTextAr" className="text-sm font-medium">
                        {t('admin.slider.form.secondary_button_text_ar', 'نص الزر الثانوي (عربي)')}
                      </Label>
                      <Input
                        id="secondaryButtonTextAr"
                        value={formData.secondaryButtonTextAr}
                        onChange={(e) => updateFormField('secondaryButtonTextAr', e.target.value)}
                        placeholder={t('admin.slider.form.secondary_button_text_ar_placeholder', 'مثل: عروض خاصة')}
                        className="text-right"
                        dir="rtl"
                      />
                    </div>
                  </div>
                </TabsContent>

                {/* English Content */}
                <TabsContent value="english" className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-sm font-medium">
                        {t('admin.slider.form.title_en', 'Main Title (English)')} *
                      </Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => updateFormField('title', e.target.value)}
                        placeholder={t('admin.slider.form.title_en_placeholder', 'Enter the main title in English')}
                        dir="ltr"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subtitle" className="text-sm font-medium">
                        {t('admin.slider.form.subtitle_en', 'Subtitle (English)')}
                      </Label>
                      <Input
                        id="subtitle"
                        value={formData.subtitle}
                        onChange={(e) => updateFormField('subtitle', e.target.value)}
                        placeholder={t('admin.slider.form.subtitle_en_placeholder', 'Enter the subtitle in English')}
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-sm font-medium">
                      {t('admin.slider.form.description_en', 'Description (English)')}
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => updateFormField('description', e.target.value)}
                      placeholder={t('admin.slider.form.description_en_placeholder', 'Enter a detailed description of the slide in English')}
                      className="min-h-[100px]"
                      dir="ltr"
                      rows={4}
                    />
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="buttonText" className="text-sm font-medium">
                        {t('admin.slider.form.button_text_en', 'Primary Button Text (English)')}
                      </Label>
                      <Input
                        id="buttonText"
                        value={formData.buttonText}
                        onChange={(e) => updateFormField('buttonText', e.target.value)}
                        placeholder={t('admin.slider.form.button_text_en_placeholder', 'e.g., Explore Now')}
                        dir="ltr"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="secondaryButtonText" className="text-sm font-medium">
                        {t('admin.slider.form.secondary_button_text_en', 'Secondary Button Text (English)')}
                      </Label>
                      <Input
                        id="secondaryButtonText"
                        value={formData.secondaryButtonText}
                        onChange={(e) => updateFormField('secondaryButtonText', e.target.value)}
                        placeholder={t('admin.slider.form.secondary_button_text_en_placeholder', 'e.g., Special Offers')}
                        dir="ltr"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Button Links Section */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="buttonLink" className="text-sm font-medium">
                    {t('admin.slider.form.button_link', 'رابط الزر الرئيسي')}
                  </Label>
                  <Input
                    id="buttonLink"
                    value={formData.buttonLink}
                    onChange={(e) => updateFormField('buttonLink', e.target.value)}
                    placeholder={t('admin.slider.form.button_link_placeholder', 'مثل: /packages أو https://example.com')}
                    dir="ltr"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="secondaryButtonLink" className="text-sm font-medium">
                    {t('admin.slider.form.secondary_button_link', 'رابط الزر الثانوي')}
                  </Label>
                  <Input
                    id="secondaryButtonLink"
                    value={formData.secondaryButtonLink}
                    onChange={(e) => updateFormField('secondaryButtonLink', e.target.value)}
                    placeholder={t('admin.slider.form.secondary_button_link_placeholder', 'مثل: /offers أو https://example.com')}
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Image Section */}
              <div className="space-y-4">
                <Label className="text-sm font-medium">{t('admin.slider.form.image', 'صورة السلايد')} *</Label>
                
                <Tabs value={imageTab} onValueChange={(value) => setImageTab(value as typeof imageTab)}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="url" className="flex items-center gap-2">
                      <Link2 className="h-4 w-4" />
                      {t('admin.slider.form.image_url_tab', 'رابط مباشر')}
                    </TabsTrigger>
                    <TabsTrigger value="upload" className="flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      {t('admin.slider.form.image_upload_tab', 'رفع ملف')}
                    </TabsTrigger>
                    <TabsTrigger value="gallery" className="flex items-center gap-2">
                      <Image className="h-4 w-4" />
                      {t('admin.slider.form.image_gallery_tab', 'المعرض')}
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="url" className="space-y-3">
                    <Input
                      value={formData.imageUrl}
                      onChange={(e) => updateFormField('imageUrl', e.target.value)}
                      placeholder={t('admin.slider.form.image_url_placeholder', 'أدخل رابط الصورة أو @assets/filename.png')}
                      dir="ltr"
                    />
                  </TabsContent>
                  
                  <TabsContent value="upload" className="space-y-3">
                    <div className="border-2 border-dashed border-blue-300 rounded-xl p-8 text-center bg-blue-50 hover:bg-blue-100 transition-colors">
                      <div
                        onClick={() => !isUploading && fileInputRef.current?.click()}
                        className={`cursor-pointer ${isUploading ? 'opacity-50' : ''}`}
                      >
                        <div className="flex flex-col items-center gap-4">
                          {isUploading ? (
                            <div className="flex flex-col items-center gap-2">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                              <p className="text-sm text-blue-600 font-medium">{uploadProgress}</p>
                            </div>
                          ) : (
                            <>
                              <Upload className="h-12 w-12 text-blue-500" />
                              <div>
                                <p className="text-lg font-medium text-blue-700">{t('admin.slider.form.choose_image', 'اختر ملف الصورة')}</p>
                                <p className="text-sm text-blue-500 mt-1">
                                  {t('admin.slider.form.image_formats', 'JPG, PNG, WebP (حد أقصى 5 ميجابايت)')}
                                </p>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="gallery" className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      {presetImages.map((image, index) => (
                        <div 
                          key={index}
                          className="group border rounded-xl p-4 cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
                          onClick={() => selectPresetImage(image.url)}
                        >
                          <div className={`aspect-video bg-gradient-to-r ${image.gradient} rounded-lg mb-3 relative overflow-hidden`}>
                            <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-10 transition-all duration-200"></div>
                            <div className="absolute bottom-2 right-2">
                              <CheckCircle className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                            </div>
                          </div>
                          <p className="text-sm text-center font-medium text-gray-700">{image.name}</p>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>

                {/* Image Preview */}
                {formData.imageUrl && (
                  <div className="mt-6">
                    <Label className="text-sm font-medium">{t('admin.slider.form.image_preview', 'معاينة الصورة')}</Label>
                    <div className="mt-2 relative w-full h-64 bg-gray-100 rounded-xl overflow-hidden shadow-inner">
                      <img
                        src={formData.imageUrl}
                        alt={t('admin.slider.form.image_preview_alt', 'معاينة السلايد')}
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

              {/* Settings */}
              <div className="grid gap-6 md:grid-cols-2 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="order">{t('admin.slider.form.display_order', 'ترتيب العرض')}</Label>
                  <Input
                    id="order"
                    type="number"
                    value={formData.order}
                    onChange={(e) => updateFormField('order', parseInt(e.target.value) || 0)}
                    placeholder="0"
                    dir="ltr"
                  />
                  <p className="text-xs text-gray-500">
                    {t('admin.slider.form.display_order_help', 'الأرقام الأصغر تظهر أولاً (0 = الأول)')}
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <Label htmlFor="active" className="font-medium">
                      {t('admin.slider.form.active_status', 'نشط (ظاهر في الموقع)')}
                    </Label>
                    <p className="text-xs text-gray-500 mt-1">
                      {t('admin.slider.form.active_status_help', 'السلايدات غير النشطة لن تظهر للزوار')}
                    </p>
                  </div>
                  <Switch
                    id="active"
                    checked={formData.active}
                    onCheckedChange={(checked) => updateFormField('active', checked)}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-6 border-t">
                <Button
                  type="submit"
                  disabled={createSlideMutation.isPending || isUploading}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {createSlideMutation.isPending 
                    ? t('admin.slider.form.creating', 'جاري الإنشاء...') 
                    : t('admin.slider.form.create_slide', 'إنشاء السلايد')
                  }
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/admin/slider")}
                  className="flex-1"
                >
                  {t('admin.common.cancel', 'إلغاء')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}