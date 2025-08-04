import { Express, Request, Response } from "express";
import { storage } from './storage';

export function setupHeroSlidesRoutes(app: Express) {
  // Get all hero slides (admin)
  app.get('/api/hero-slides', async (req: Request, res: Response) => {
    try {
      const slides = await storage.getActiveHeroSlides();
      res.json(slides);
    } catch (error) {
      console.error('Error fetching hero slides:', error);
      res.status(500).json({ message: 'Failed to fetch slides' });
    }
  });

  // Get active hero slides (public)
  app.get('/api/hero-slides/active', async (req: Request, res: Response) => {
    try {
      const slides = await storage.getActiveHeroSlides();
      res.json(slides);
    } catch (error) {
      console.error('Error fetching active hero slides:', error);
      res.status(500).json({ message: 'Failed to fetch active slides' });
    }
  });

  // Create new hero slide
  app.post('/api/hero-slides', async (req: Request, res: Response) => {
    try {
      const {
        title,
        titleAr,
        subtitle,
        subtitleAr,
        description,
        descriptionAr,
        imageUrl,
        buttonText,
        buttonTextAr,
        buttonLink,
        secondaryButtonText,
        secondaryButtonTextAr,
        secondaryButtonLink,
        order = 0,
        active = true
      } = req.body;

      if ((!title && !titleAr) || !imageUrl) {
        return res.status(400).json({ message: 'Title (in at least one language) and image URL are required' });
      }

      const newSlide = await storage.createHeroSlide({
        title,
        titleAr,
        subtitle,
        subtitleAr,
        description,
        descriptionAr,
        imageUrl,
        buttonText,
        buttonTextAr,
        buttonLink,
        secondaryButtonText,
        secondaryButtonTextAr,
        secondaryButtonLink,
        order,
        active
      });

      res.status(201).json(newSlide);
    } catch (error) {
      console.error('Error creating hero slide:', error);
      res.status(500).json({ message: 'Failed to create slide' });
    }
  });
}