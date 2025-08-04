import { useState, useEffect } from "react";
import { getUserDisplayName } from "@/lib/date-utils";

interface UserDisplayProps {
  userId?: number;
  fallback?: string;
  className?: string;
}

/**
 * Component that displays a user's name by fetching their information from the API
 * Shows actual username/display name instead of "User #1"
 */
export function UserDisplay({ userId, fallback = "N/A", className }: UserDisplayProps) {
  const [displayName, setDisplayName] = useState<string>(fallback);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!userId && userId !== 0) {
      setDisplayName(fallback);
      return;
    }

    setIsLoading(true);
    getUserDisplayName(userId)
      .then(name => {
        setDisplayName(name);
      })
      .catch(error => {
        console.error('Error fetching user display name:', error);
        setDisplayName(`User #${userId}`);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [userId, fallback]);

  if (isLoading) {
    return <span className={className}>Loading...</span>;
  }

  return <span className={className}>{displayName}</span>;
}