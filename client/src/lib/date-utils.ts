/**
 * Date formatting utilities for the application
 */

/**
 * Format date as DD/MM/YYYY HH:MM:SS
 * @param dateString - ISO date string or Date object
 * @returns Formatted date string
 */
export function formatAuditDate(dateString?: string | Date): string {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    
    // Check if date is valid
    if (isNaN(date.getTime())) return 'Invalid Date';
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    
    return `${day}/${month}/${year}, ${hours}:${minutes}:${seconds}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid Date';
  }
}

/**
 * Format user ID display
 * @param userId - User ID number
 * @returns Formatted user ID string
 */
export function formatUserId(userId?: number): string {
  if (!userId && userId !== 0) return 'N/A';
  return `User #${userId}`;
}