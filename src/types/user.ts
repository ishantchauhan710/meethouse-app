export interface User {
  id: string;
  displayName: string;
  photoURL?: string;
  email?: string;

  createdAt: number;
  updatedAt: number;
}