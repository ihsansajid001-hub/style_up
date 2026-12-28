import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, Search, Tag, Eye, EyeOff, Package } from 'lucide-react';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';

interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parent_id?: number;
  parent_name?: string;
  image?: string;
  is_active: boolean;
  sort_order: number;
  product_count: number;
  created_at: string;
  updated_at: string;
}

export function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parent_id: '',
    image: '',
    is_active: true,
    sort_order: 0
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const getAdminToken = () => {
    const adminAuth = localStorage.getItem('styleup_admin_auth');
    if (adminAuth) {
      try {
        const parsed = JSON.parse(adminAuth);
        return parsed.token || null;
      } catch {
        return null;
      }
    }
    return null;
  };

  const loadCategories = async () => {
    try {
      setLoading(true);
      const token = getAdminToken();
      
      const response = await fetch(`${API_BASE_URL}/admin/categories/get-all.php`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setCategories(data.data);
      } else {
        toast.error(data.message || 'Failed to load categories');
      }
    } catch (error: any) {
      toast.error('Failed to load categories: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = getAdminToken();
      const url = editingCategory 
        ? `${API_BASE_URL}/admin/categories/update.php`
        : `${API_BASE_URL}/admin/categories/create.php`;
      
      const method = editingCategory ? 'PUT' : 'POST';
      
      const payload = editingCategory 
        ? { ...formData, id: editingCategory.id }
        : formData;
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast.success(data.message);
        loadCategories();
        handleCloseModal();
      } else {
        toast.error(data.message || 'Operation failed');
      }
    } catch (error: any) {
      toast.error('Operation failed: ' + error.message);
    }
  };

  const handleDelete = async (categoryId: number) => {
    if (!confirm('Are you sure you want to delete this category?')) {
      return;
    }
    
    try {
      const token = getAdminToken();
      
      const response = await fetch(`${API_BASE_URL}/admin/categories/delete.php?id=${categoryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast.success(data.message);
        loadCategories();
      } else {
        toast.error(data.message || 'Failed to delete category');
      }
    } catch (error: any) {
      toast.error('Failed to delete category: ' + error.message);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      parent_id: category.parent_id?.toString() || '',
      image: category.image || '',
      is_active: category.is_active,
      sort_order: category.sort_order
    });
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingCategory(null);
    setFormData({
      name: '',
      description: '',
      parent_id: '',
      image: '',
      is_active: true,
      sort_order: 0
    });
  };

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cat.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Category Management
          </h2>
          <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Manage product categories that appear in the navigation
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Add Category</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search categories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        />
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Loading categories...
            </p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Tag className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              No categories found
            </p>
          </div>
        ) : (
          filteredCategories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card rounded-lg border border-border p-4 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Tag className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-foreground font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      {category.name}
                    </h3>
                    {category.parent_name && (
                      <p className="text-xs text-muted-foreground">
                        Parent: {category.parent_name}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  {category.is_active ? (
                    <span title="Active"><Eye className="w-4 h-4 text-green-600" /></span>
                  ) : (
                    <span title="Inactive"><EyeOff className="w-4 h-4 text-muted-foreground" /></span>
                  )}
                </div>
              </div>

              {category.description && (
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  {category.description}
                </p>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Package className="w-4 h-4" />
                  <span>{category.product_count} products</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEdit(category)}
                    className="p-2 hover:bg-secondary rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button
                    onClick={() => handleDelete(category.id)}
                    className="p-2 hover:bg-secondary rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-border">
                <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  {editingCategory ? 'Edit Category' : 'Add New Category'}
                </h3>
                <p className="text-muted-foreground mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  {editingCategory ? 'Update category details' : 'Create a new category for products'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Category Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                    placeholder="e.g., Fashion, Decorations, Paintings"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                    placeholder="Brief description of the category"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Parent Category
                    </label>
                    <select
                      value={formData.parent_id}
                      onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      <option value="">None (Top Level)</option>
                      {categories
                        .filter(c => !editingCategory || c.id !== editingCategory.id)
                        .map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={formData.sort_order}
                      onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Image URL (optional)
                  </label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                    placeholder="https://example.com/image.jpg"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-4 h-4 text-primary border-border rounded focus:ring-2 focus:ring-primary"
                  />
                  <label htmlFor="is_active" className="text-sm text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Active (visible in navigation)
                  </label>
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-6 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {editingCategory ? 'Update Category' : 'Create Category'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
