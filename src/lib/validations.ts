import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string()
    .trim()
    .min(1, 'Veuillez entrer votre email')
    .email('Adresse email invalide')
    .max(255, 'Email trop long'),
  password: z.string()
    .min(1, 'Veuillez entrer votre mot de passe')
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
});

export const signUpSchema = z.object({
  email: z.string()
    .trim()
    .min(1, 'Veuillez entrer votre email')
    .email('Adresse email invalide')
    .max(255, 'Email trop long'),
  password: z.string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .max(72, 'Le mot de passe ne doit pas dépasser 72 caractères')
    .regex(/[A-Z]/, 'Doit contenir au moins une majuscule')
    .regex(/[a-z]/, 'Doit contenir au moins une minuscule')
    .regex(/[0-9]/, 'Doit contenir au moins un chiffre')
    .regex(/[^A-Za-z0-9]/, 'Doit contenir au moins un caractère spécial'),
  fullName: z.string()
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Nom trop long'),
  phone: z.string()
    .trim()
    .optional()
    .refine(val => !val || /^\+?[\d\s-]{6,20}$/.test(val), {
      message: 'Numéro de téléphone invalide',
    }),
});

export const bookingSchema = z.object({
  checkIn: z.string().min(1, 'Date d\'arrivée requise'),
  checkOut: z.string().min(1, 'Date de départ requise'),
  guests: z.number().min(1, 'Au moins 1 voyageur').max(20, 'Maximum 20 voyageurs'),
  specialRequests: z.string().max(500, 'Maximum 500 caractères').optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Nom requis').max(100),
  email: z.string().trim().email('Email invalide').max(255),
  message: z.string().trim().min(10, 'Minimum 10 caractères').max(1000, 'Maximum 1000 caractères'),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
