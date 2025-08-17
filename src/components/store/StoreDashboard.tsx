import React, { useState, useEffect } from 'react';
import { Star, TrendingUp, Plus, Store } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardAPI, storesAPI } from '../../services/api';
import Layout from '../common/Layout';
import Card from '../common/Card';
import Table, { Column } from '../common/Table';
import Button from '../common/Button';
import AddStoreModal from './AddStoreModal';

interface UserRating {
  id: string;
  user_name: string;
  user_email: string;
  rating: number;
  comment?: string;
  created_at: string;
}

interface StoreData {
  id: string;
  name: string;
  email: string;
  address: string;
  overall_rating: number;
  total_ratings: number;
  created_at: string;
}

const StoreDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState<StoreData[]>([]);
  const [selectedStore, setSelectedStore] = useState<StoreData | null>(null);
  const [ratings, setRatings] = useState<UserRating[]>([]);
  const [storeStats, setStoreStats] = useState({
    averageRating: 0,
    totalRatings: 0,
    storeName: '',
    storeId: '',
  });
  const [showAddStore, setShowAddStore] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const storesData = await storesAPI.getAllForOwner();
      setStores(storesData);
      
      // If stores exist, select the first one by default
      if (storesData.length > 0) {
        setSelectedStore(storesData[0]);
        await fetchStoreStats(storesData[0].id);
        await fetchStoreRatings(storesData[0].id);
      }
    } catch (error) {
      console.error('Error fetching stores:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStoreStats = async (storeId: string) => {
    try {
      const statsData = await dashboardAPI.getStoreOwnerStats();
      setStoreStats(statsData);
    } catch (error) {
      console.error('Error fetching store stats:', error);
    }
  };

  const fetchStoreRatings = async (storeId: string) => {
    try {
      const ratingsData = await storesAPI.getRatings(storeId);
      setRatings(ratingsData);
    } catch (error) {
      console.error('Error fetching store ratings:', error);
    }
  };

  const handleStoreSelect = async (store: StoreData) => {
    setSelectedStore(store);
    await fetchStoreStats(store.id);
    await fetchStoreRatings(store.id);
  };

  const handleAddStore = async (storeData: any) => {
    try {
      const newStore = await storesAPI.createForOwner(storeData);
      setStores(prev => [newStore, ...prev]);
      setShowAddStore(false);
      
      // If this is the first store, select it
      if (stores.length === 0) {
        setSelectedStore(newStore);
        await fetchStoreStats(newStore.id);
        await fetchStoreRatings(newStore.id);
      }
    } catch (error) {
      console.error('Error adding store:', error);
      throw error;
    }
  };

  const storeColumns: Column[] = [
    { key: 'name', title: 'Store Name', sortable: true },
    { key: 'email', title: 'Email', sortable: true },
    { key: 'address', title: 'Address', sortable: true },
    {
      key: 'overall_rating',
      title: 'Rating',
      sortable: true,
      render: (value) => (
        <div className="flex items-center">
          <Star className="text-yellow-400 mr-1" size={16} />
          <span>{Number(value).toFixed(1)}</span>
        </div>
      ),
    },
    {
      key: 'total_ratings',
      title: 'Total Ratings',
      sortable: true,
    },
  ];

  const ratingColumns: Column[] = [
    {
      key: 'user_name',
      title: 'Customer Name',
      sortable: true,
    },
    {
      key: 'user_email',
      title: 'Customer Email',
      sortable: true,
    },
    {
      key: 'rating',
      title: 'Rating',
      sortable: true,
      render: (value) => (
        <div className="flex items-center">
          <Star className="text-yellow-400 mr-1" size={16} />
          <span className="font-medium">{value}</span>
        </div>
      ),
    },
    {
      key: 'comment',
      title: 'Comment',
      render: (value) => (
        <div className="max-w-xs">
          <p className="text-sm text-gray-600 truncate" title={value}>
            {value || 'No comment'}
          </p>
        </div>
      ),
    },
    {
      key: 'created_at',
      title: 'Date',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ];

  if (loading) {
    return <Layout title="Store Dashboard"><div className="text-center py-8">Loading...</div></Layout>;
  }

  return (
    <Layout title="Store Dashboard">
      {/* Store Selection and Add Store Button */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold text-gray-800">My Stores</h2>
          <Button onClick={() => setShowAddStore(true)}>
            <Plus size={16} className="mr-2" />
            Add New Store
          </Button>
        </div>
      </div>

      {/* Store List */}
      {stores.length > 0 ? (
        <Card title="My Stores" className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {stores.map((store) => (
              <div
                key={store.id}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedStore?.id === store.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleStoreSelect(store)}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-800">{store.name}</h3>
                  <Store size={20} className="text-gray-400" />
                </div>
                <p className="text-sm text-gray-600 mb-2">{store.email}</p>
                <p className="text-sm text-gray-600 mb-3">{store.address}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Star className="text-yellow-400 mr-1" size={14} />
                    <span className="text-sm font-medium">{Number(store.overall_rating).toFixed(1)}</span>
                  </div>
                  <span className="text-sm text-gray-500">{store.total_ratings} ratings</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card className="mb-6">
          <div className="text-center py-8">
            <Store size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No stores yet</h3>
            <p className="text-gray-500 mb-4">Create your first store to get started</p>
            <Button onClick={() => setShowAddStore(true)}>
              <Plus size={16} className="mr-2" />
              Add Your First Store
            </Button>
          </div>
        </Card>
      )}

      {/* Selected Store Dashboard */}
      {selectedStore && (
        <>
          {/* Store Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <div className="flex items-center">
                <Star size={32} className="mr-4" />
                <div>
                  <p className="text-blue-100">Average Rating</p>
                  <p className="text-3xl font-bold">{Number(selectedStore.overall_rating).toFixed(1)}/5.0</p>
                </div>
              </div>
            </Card>

            <Card className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white">
              <div className="flex items-center">
                <TrendingUp size={32} className="mr-4" />
                <div>
                  <p className="text-emerald-100">Total Ratings</p>
                  <p className="text-3xl font-bold">{selectedStore.total_ratings}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Store Information */}
          <Card title={`Store Information - ${selectedStore.name}`} className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
                <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">{selectedStore.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
                <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">{user?.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">{selectedStore.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">{selectedStore.address}</p>
              </div>
            </div>
          </Card>

          {/* Customer Ratings */}
          <Card title="Customer Ratings" subtitle="View all ratings and reviews from your customers">
            <Table
              columns={ratingColumns}
              data={ratings}
              searchable
              searchFields={['user_name', 'user_email', 'comment']}
              pagination
              pageSize={10}
            />
          </Card>
        </>
      )}

      {/* Add Store Modal */}
      {showAddStore && (
        <AddStoreModal
          isOpen={showAddStore}
          onClose={() => setShowAddStore(false)}
          onAdd={handleAddStore}
        />
      )}
    </Layout>
  );
};

export default StoreDashboard;