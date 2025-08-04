import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { packages } from './shared/schema';
import { eq } from 'drizzle-orm';

const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql);

async function fixPackage17() {
  try {
    console.log('🔧 Fixing Package ID 17 null values...');
    
    // Get current package 17 data
    const currentPackage = await db.select().from(packages).where(eq(packages.id, 17));
    
    if (currentPackage.length === 0) {
      console.log('❌ Package 17 not found');
      await sql.end();
      return;
    }
    
    const pkg = currentPackage[0];
    console.log('📦 Current Package 17 title:', pkg.title);
    
    // Update package 17 with missing essential fields
    const updateData = {
      shortDescription: pkg.shortDescription || 'Test Package 3 - Comprehensive Travel Experience',
      overview: pkg.overview || 'This is a test package designed to showcase various travel features and services. Experience the best of what we have to offer with this carefully curated travel package.',
      description: pkg.description || 'A comprehensive test package that includes multiple destinations, activities, and services. Perfect for testing all platform features and ensuring quality assurance.',
      imageUrl: pkg.imageUrl || 'https://via.placeholder.com/800x400/4F46E5/FFFFFF?text=Test+Package+3',
      currency: pkg.currency || 'USD',
      durationType: pkg.durationType || 'days',
      reviewCount: pkg.reviewCount || 0,
      rating: pkg.rating || 45, // 4.5 stars
      maxGroupSize: pkg.maxGroupSize || 15,
      adultCount: pkg.adultCount || 2,
      childrenCount: pkg.childrenCount || 0,
      infantCount: pkg.infantCount || 0,
      featured: pkg.featured !== null ? pkg.featured : false,
      categoryId: pkg.categoryId || 1, // Assuming category 1 exists
      type: pkg.type || 'package',
      pricingMode: pkg.pricingMode || 'per_booking',
      language: pkg.language || 'english',
      roomDistributionOrder: pkg.roomDistributionOrder || 1,
      bestTimeToVisit: pkg.bestTimeToVisit || 'Year-round',
      route: pkg.route || 'Multiple destinations',
      transportation: pkg.transportation || 'Air-conditioned vehicle',
      transportationPrice: pkg.transportationPrice || 0,
      // JSON fields
      galleryUrls: pkg.galleryUrls || [],
      inclusions: pkg.inclusions || [
        'Professional tour guide',
        'Transportation',
        'Entrance fees',
        'Travel insurance'
      ],
      idealFor: pkg.idealFor || [
        'Adventure seekers',
        'Families',
        'Culture enthusiasts'
      ],
      includedFeatures: pkg.includedFeatures || [
        'Professional guide service',
        'All transportation included',
        'Entry tickets to attractions',
        'Travel insurance coverage'
      ],
      excludedFeatures: pkg.excludedFeatures || [
        'Personal expenses',
        'Tips and gratuities',
        'Additional meals not mentioned'
      ],
      itinerary: pkg.itinerary || [
        {
          day: 1,
          title: 'Arrival and City Tour',
          description: 'Arrive at destination and enjoy a comprehensive city tour with local guide.',
          activities: ['Airport transfer', 'City orientation tour', 'Welcome dinner'],
          meals: ['Dinner'],
          accommodation: 'Hotel check-in'
        },
        {
          day: 2,
          title: 'Cultural Exploration',
          description: 'Deep dive into local culture and traditions.',
          activities: ['Museum visits', 'Local market tour', 'Cultural show'],
          meals: ['Breakfast', 'Lunch'],
          accommodation: 'Hotel stay'
        },
        {
          day: 3,
          title: 'Adventure Activities',
          description: 'Exciting adventure activities and experiences.',
          activities: ['Outdoor adventures', 'Photography session', 'Local interactions'],
          meals: ['Breakfast'],
          accommodation: 'Hotel stay'
        }
      ],
      whatToPack: pkg.whatToPack || [
        'Comfortable walking shoes',
        'Light jacket or sweater',
        'Camera and batteries',
        'Sunscreen and sunhat',
        'Personal medications',
        'Travel documents'
      ],
      optionalExcursions: pkg.optionalExcursions || [
        {
          name: 'Sunset Photography Tour',
          description: 'Capture stunning sunset views with professional guidance',
          price: 75,
          duration: '2 hours'
        }
      ],
      accommodationHighlights: pkg.accommodationHighlights || [
        'Premium hotel location',
        '4-star accommodation standard',
        'Daily housekeeping service',
        'Complimentary WiFi'
      ],
      transportationDetails: pkg.transportationDetails || [
        'Modern air-conditioned vehicles',
        'Professional drivers',
        'Airport transfers included',
        'Comfortable seating arrangement'
      ],
      cancellationPolicy: pkg.cancellationPolicy || 'Free cancellation up to 48 hours before travel date. 50% refund for cancellations made 24-48 hours before. No refund for cancellations made less than 24 hours before travel.',
      childrenPolicy: pkg.childrenPolicy || 'Children under 2 travel free. Children 2-12 receive 25% discount. Children must be accompanied by adults.',
      termsAndConditions: pkg.termsAndConditions || 'Standard terms and conditions apply. Full payment required at booking. Travel insurance recommended.',
      customText: pkg.customText || 'This test package demonstrates our platform capabilities and provides a comprehensive travel experience for quality assurance purposes.'
    };
    
    // Update the package
    const updatedPackage = await db
      .update(packages)
      .set(updateData)
      .where(eq(packages.id, 17))
      .returning();
    
    console.log('✅ Package 17 updated successfully!');
    console.log('📊 Updated fields:', Object.keys(updateData).length);
    
    // Verify the update
    const verifyPackage = await db.select().from(packages).where(eq(packages.id, 17));
    const nullFields = Object.entries(verifyPackage[0]).filter(([key, value]) => value === null);
    
    console.log(`🎯 Package 17 now has ${nullFields.length} null fields (down from many)`);
    console.log('Remaining null fields:', nullFields.map(([key]) => key));
    
    await sql.end();
    
  } catch (error) {
    console.error('❌ Error fixing package 17:', error);
    await sql.end();
  }
}

fixPackage17();