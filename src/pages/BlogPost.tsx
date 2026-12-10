import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/lib/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Calendar, User, ArrowLeft, Loader2 } from "lucide-react";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  content: string;
  image_url?: string;
  category: string;
  author: string;
  created_at: string;
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) return;
      
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .single();

      if (error) {
        console.error("Error fetching post:", error);
      } else {
        setPost(data);
      }
      setLoading(false);
    };

    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-secondary" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">Post not found</h1>
        <Link to="/blog" className="text-secondary hover:underline">Return to Blog</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO title={`${post.title} – Blog`} description={post.title} url={`/blog/${post.slug}`} />
      <Header />

      <main className="container max-w-4xl py-12 md:py-20">
        {/* Back Button */}
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-secondary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to all articles
        </Link>

        {/* Post Header */}
        <div className="mb-10 text-center">
          <span className="text-xs font-bold text-secondary uppercase tracking-wider mb-3 block">
            {post.category}
          </span>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
            {post.title}
          </h1>
          
          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><User className="h-4 w-4" /> {post.author}</span>
            <span className="flex items-center gap-2"><Calendar className="h-4 w-4" /> {new Date(post.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Featured Image */}
        {post.image_url && (
          <div className="aspect-video w-full rounded-xl overflow-hidden mb-12 border border-border">
            <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Post Content - THIS RENDERS YOUR HTML TAGS */}
        <div 
          className="prose prose-lg prose-slate max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: post.content }} 
        />

      </main>
      <Footer />
    </div>
  );
};

export default BlogPost;