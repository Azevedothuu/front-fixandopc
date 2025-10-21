import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  ArrowLeft, 
  Heart, 
  MessageCircle, 
  User, 
  Calendar,
  Loader2,
  Send,
  Edit,
  Trash2
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const PostDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  const fetchPost = async () => {
    try {
      const response = await api.get(`/posts/${id}`);
      setPost(response.data);
      setLikesCount(response.data.likes_count);
    } catch (err) {
      setError('Post não encontrado');
    }
  };

  const fetchComments = async () => {
    try {
      const response = await api.get(`/posts/${id}/comments`);
      setComments(response.data.comments);
    } catch (err) {
      console.error('Erro ao buscar comentários:', err);
    }
  };

  const checkUserLike = async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await api.get(`/posts/${id}/check-like`);
      setLiked(response.data.liked);
    } catch (err) {
      console.error('Erro ao verificar curtida:', err);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await api.post(`/posts/${id}/like`);
      setLiked(response.data.liked);
      setLikesCount(response.data.likes_count);
    } catch (err) {
      console.error('Erro ao curtir post:', err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setSubmittingComment(true);
    try {
      await api.post(`/posts/${id}/comments`, { content: newComment });
      setNewComment('');
      fetchComments(); // Recarregar comentários
    } catch (err) {
      console.error('Erro ao enviar comentário:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Tem certeza que deseja deletar este comentário?')) return;
    
    try {
      await api.delete(`/comments/${commentId}`);
      fetchComments(); // Recarregar comentários
    } catch (err) {
      console.error('Erro ao deletar comentário:', err);
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Tem certeza que deseja deletar este post?')) return;
    
    try {
      await api.delete(`/posts/${id}`);
      navigate('/');
    } catch (err) {
      console.error('Erro ao deletar post:', err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchPost(),
        fetchComments(),
        checkUserLike()
      ]);
      setLoading(false);
    };
    
    loadData();
  }, [id, isAuthenticated]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">{error || 'Post não encontrado'}</p>
        <Button onClick={() => navigate('/')}>
          Voltar ao início
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => navigate(-1)}
          className="flex items-center space-x-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </Button>
        
        {user && user.id === post.user_id && (
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate(`/edit-post/${post.id}`)}
            >
              <Edit className="h-4 w-4 mr-1" />
              Editar
            </Button>
            <Button 
              variant="destructive" 
              size="sm"
              onClick={handleDeletePost}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Deletar
            </Button>
          </div>
        )}
      </div>

      {/* Post */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-primary/10 p-2 rounded-full">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <Link 
                  to={`/profile/${post.user_id}`}
                  className="font-semibold hover:text-primary transition-colors"
                >
                  {post.author}
                </Link>
                <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>
                    {formatDistanceToNow(new Date(post.created_at), { 
                      addSuffix: true, 
                      locale: ptBR 
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
          <div className="prose max-w-none mb-6">
            <p className="whitespace-pre-wrap text-foreground leading-relaxed">
              {post.content}
            </p>
          </div>
          
          <div className="flex items-center space-x-4 pt-4 border-t">
            <Button
              variant={liked ? "default" : "ghost"}
              size="sm"
              onClick={handleLike}
              disabled={!isAuthenticated}
              className="flex items-center space-x-1"
            >
              <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
              <span>{likesCount}</span>
            </Button>
            
            <div className="flex items-center space-x-1 text-muted-foreground">
              <MessageCircle className="h-4 w-4" />
              <span>{comments.length} comentários</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comment Form */}
      {isAuthenticated && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold">Adicionar comentário</h3>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCommentSubmit} className="space-y-4">
              <Textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Compartilhe sua opinião ou faça uma pergunta..."
                rows={3}
              />
              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  disabled={!newComment.trim() || submittingComment}
                  size="sm"
                >
                  {submittingComment ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Comentar
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Comments */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">
          Comentários ({comments.length})
        </h3>
        
        {comments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground">
                Nenhum comentário ainda. Seja o primeiro a comentar!
              </p>
            </CardContent>
          </Card>
        ) : (
          comments.map((comment) => (
            <Card key={comment.id}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="bg-primary/10 p-1.5 rounded-full">
                      <User className="h-3 w-3 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Link 
                          to={`/profile/${comment.user_id}`}
                          className="font-medium hover:text-primary transition-colors"
                        >
                          {comment.author}
                        </Link>
                        <span className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(comment.created_at), { 
                            addSuffix: true, 
                            locale: ptBR 
                          })}
                        </span>
                      </div>
                      <p className="text-foreground whitespace-pre-wrap">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                  
                  {user && user.id === comment.user_id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default PostDetail;

