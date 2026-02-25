import { userService } from "../services/userServices";

export const mockUsers = {
  'demo@datablist.com': {
    email: 'demo@datablist.com',
    password: 'demo123',
    name: 'Demo User',
    joinedDate: '2024-01-15',
    totalFilesProcessed: 127,
    totalRowsCleaned: 45230
  }
};

export const getUser = (email, password) => {
  const user = mockUsers[email];
  if (user && user.password === password) {
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  return null;
};

export const createUser = (data) => {
 try {
        const response = userService.register(data)
        console.log('responsse',response);
        
 } catch (error) {
  console.log(error);
  
 }
}
