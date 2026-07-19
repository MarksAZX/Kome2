import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { User, Cat, Dog, Barbell, Coffee, Heart, Star, Alien } from '@phosphor-icons/react';

export const AVATAR_ICONS: Record<string, { icon: any, bg: string, color: string }> = {
  User: { icon: User, bg: 'bg-blue-500/20', color: 'text-blue-500' },
  Cat: { icon: Cat, bg: 'bg-orange-500/20', color: 'text-orange-500' },
  Dog: { icon: Dog, bg: 'bg-amber-500/20', color: 'text-amber-500' },
  Barbell: { icon: Barbell, bg: 'bg-zinc-500/20', color: 'text-zinc-500' },
  Coffee: { icon: Coffee, bg: 'bg-brown-500/20', color: 'text-amber-700' },
  Heart: { icon: Heart, bg: 'bg-rose-500/20', color: 'text-rose-500' },
  Star: { icon: Star, bg: 'bg-yellow-500/20', color: 'text-yellow-500' },
  Alien: { icon: Alien, bg: 'bg-emerald-500/20', color: 'text-emerald-500' },
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function compressImageBase64(base64Str: string, maxWidth = 800, maxHeight = 800, quality = 0.7): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
  });
}
