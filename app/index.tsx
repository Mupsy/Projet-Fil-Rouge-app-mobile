import { Redirect } from 'expo-router';
import { useSelector } from 'react-redux';

export default function Index() {
  const isAuthenticated = useSelector((state: any) => state.auth.isAuthenticated);
  return isAuthenticated 
    ? <Redirect href="/home" /> 
    : <Redirect href="/login" />;
}