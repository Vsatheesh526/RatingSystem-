import React, { useState, useEffect } from 'react';
import { usersAPI, storesAPI, dashboardAPI } from '../../services/api';
import Layout from '../common/Layout';
import Card from '../common/Card';
import Table, { Column } from '../common/Table';
import Button from '../common/Button';
import { Users, Store, Star, Plus } from 'lucide-react';
import AddUserModal from './AddUserModal';
import AddStoreModal from './AddStoreModal';

interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: 'admin' | 'store_owner' | 'user';
  rating?: number;
}

interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  rating: number;
}

interface DashboardStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddStore, setShowAddStore] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [usersData, storesData, statsData] = await Promise.all([
          usersAPI.getAll(),
          storesAPI.getAllForAdmin(),
          dashboardAPI.getAdminStats(),
        ]);

        setUsers(formatUserData(usersData));
        setStores(formatStoreData(storesData));
        setStats(statsData);
      } catch (err) {
        setError('Failed to load dashboard data');
        console.error('Error fetching admin data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatUserData = (usersData: any[]): User[] => {
    return usersData.map(user => ({
      ...user,
      rating: typeof user.rating === 'number' ? user.rating : undefined,
    }));
  };

  const formatStoreData = (storesData: any[]): Store[] => {
    return storesData.map(store => ({
      ...store,
      rating: Number(store.overall_rating) || 0,
    }));
  };

  const handleAddUser = async (userData: any) => {
    try {
      const newUser = await usersAPI.create(userData);
      setUsers(prev => [...prev, newUser]);
      setStats(prev => ({ ...prev, totalUsers: prev.totalUsers + 1 }));
      setShowAddUser(false);
    } catch (err) {
      console.error('Error adding user:', err);
      setError('Failed to add user');
    }
  };

  const handleAddStore = async (storeData: any) => {
    try {
      const newStore = await storesAPI.create(storeData);
      setStores(prev => [...prev, formatStoreData([newStore])[0]]);
      setStats(prev => ({ ...prev, totalStores: prev.totalStores + 1 }));
      setShowAddStore(false);
    } catch (err) {
      console.error('Error adding store:', err);
      setError('Failed to add store');
    }
  };

  const renderRating = (value: number | undefined) => {
    if (typeof value !== 'number') return '-';
    
    return (
      <div className="flex items-center">
        <Star className="text-yellow-400 mr-1" size={16} />
        <span>{value.toFixed(1)}</span>
      </div>
    );
  };

  const userColumns: Column[] = [
    { key: 'name', title: 'Name', sortable: true },
    { key: 'email', title: 'Email', sortable: true },
    { key: 'address', title: 'Address', sortable: true },
    {
      key: 'role',
      title: 'Role',
      sortable: true,
      render: (value: string) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'admin' 
            ? 'bg-purple-100 text-purple-800'
            : value === 'store_owner'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-green-100 text-green-800'
        }`}>
          {value.replace('_', ' ').toUpperCase()}
        </span>
      ),
    },
  ];

  const storeColumns: Column[] = [
    { key: 'name', title: 'Store Name', sortable: true },
    { key: 'email', title: 'Email', sortable: true },
    { key: 'address', title: 'Address', sortable: true },
    {
      key: 'rating',
      title: 'Rating',
      sortable: true,
      render: (value) => renderRating(value),
    },
  ];

  if (loading) return <Layout title="Admin Dashboard"><div className="text-center py-8">Loading...</div></Layout>;
  if (error) return <Layout title="Admin Dashboard"><div className="text-red-500 text-center py-8">{error}</div></Layout>;

  return (
    <Layout title="Admin Dashboard">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          icon={<Users size={32} />}
          label="Total Users"
          value={stats.totalUsers}
          gradient="from-blue-500 to-blue-600"
        />
        <StatCard
          icon={<Store size={32} />}
          label="Total Stores"
          value={stats.totalStores}
          gradient="from-emerald-500 to-emerald-600"
        />
        <StatCard
          icon={<Star size={32} />}
          label="Total Ratings"
          value={stats.totalRatings}
          gradient="from-amber-500 to-amber-600"
        />
      </div>

      {/* Users Section */}
      <DataSection
        title="Users Management"
        data={users}
        columns={userColumns}
        onAdd={() => setShowAddUser(true)}
        addButtonLabel="Add New User"
      />

      {/* Stores Section */}
      <DataSection
        title="Stores Management"
        data={stores}
        columns={storeColumns}
        onAdd={() => setShowAddStore(true)}
        addButtonLabel="Add New Store"
      />

      {/* Modals: Only show when triggered */}
      {showAddUser && (
        <AddUserModal
          isOpen={showAddUser}
          onClose={() => setShowAddUser(false)}
          onAdd={handleAddUser}
        />
      )}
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

// Helper Components
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  gradient: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, gradient }) => (
  <Card className={`bg-gradient-to-r ${gradient} text-white`}>
    <div className="flex items-center">
      <div className="mr-4">{icon}</div>
      <div>
        <p className="text-opacity-80">{label}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
    </div>
  </Card>
);

interface DataSectionProps {
  title: string;
  data: any[];
  columns: Column[];
  onAdd: () => void;
  addButtonLabel: string;
}

const DataSection: React.FC<DataSectionProps> = ({ 
  title, 
  data, 
  columns, 
  onAdd, 
  addButtonLabel 
}) => (
  <Card title={title} className="mb-8">
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-lg font-semibold">All {title.split(' ')[0]}</h3>
      <Button onClick={onAdd}>
        <Plus size={16} className="mr-2" />
        {addButtonLabel}
      </Button>
    </div>
    <Table
      columns={columns}
      data={data}
      searchable
      searchFields={columns.map(col => col.key)}
      pagination
      pageSize={5}
    />
  </Card>
);

export default AdminDashboard;