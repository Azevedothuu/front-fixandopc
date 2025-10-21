import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { 
  Heart, 
  MessageCircle, 
  User, 
  Calendar,
  PlusCircle,
  Loader2
} from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Simulando dados para teste
  useEffect(() => {
    setLoading(false);
    setPosts([]);
  }, []);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Welcome Section */}
      <div className="text-center py-8">
        <h1 className="text-4xl font-bold mb-4">
          Bem-vindo ao FixandoPC
        </h1>
        <p className="text-muted-foreground text-lg mb-6">
          A comunidade para entusiastas de tecnologia e hardware
        </p>
        
        {!isAuthenticated && (
          <div className="flex justify-center space-x-4">
            <Button asChild>
              <Link to="/register">Junte-se à comunidade</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/login">Já tenho conta</Link>
            </Button>
          </div>
        )}
        
        {isAuthenticated && (
          <Button asChild>
            <Link to="/create-post" className="flex items-center space-x-2">
              <PlusCircle className="h-4 w-4" />
              <span>Criar novo post</span>
            </Link>
          </Button>
        )}
      </div>

      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">
                Nenhum post encontrado. Seja o primeiro a compartilhar!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div>Posts aqui</div>
          
        )}
      </div>
    </div>
  );
};

export default Home;

