import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { validateForm, validationRules } from '../../utils/validation';
import { usersAPI } from '../../services/api';
import Layout from '../common/Layout';
import Card from '../common/Card';
import Input from '../common/Input';
import Button from '../common/Button';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm(formData, {
      currentPassword: { required: true },
      newPassword: validationRules.password,
      confirmPassword: { required: true },
    });

    if (formData.newPassword !== formData.confirmPassword) {
      validationErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    
    try {
      await usersAPI.updatePassword(formData.currentPassword, formData.newPassword);
      setSuccessMessage('Password updated successfully!');
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      setErrors({ currentPassword: (error as Error).message });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Layout title="Profile">
      <div className="max-w-2xl mx-auto">
        <Card title="User Information" className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">{user.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">{user.email}</p>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">{user.address}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg capitalize">
                {user.role.replace('_', ' ')}
              </p>
            </div>
            {user.rating && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Rating</label>
                <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                  {user.rating.toFixed(1)} / 5.0
                </p>
              </div>
            )}
          </div>
        </Card>

        <Card title="Update Password">
          {successMessage && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              value={formData.currentPassword}
              onChange={(value) => handleInputChange('currentPassword', value)}
              error={errors.currentPassword}
              placeholder="Enter your current password"
              required
            />

            <Input
              label="New Password"
              type="password"
              value={formData.newPassword}
              onChange={(value) => handleInputChange('newPassword', value)}
              error={errors.newPassword}
              placeholder="Enter new password (8-16 chars, 1 uppercase, 1 special char)"
              required
            />

            <Input
              label="Confirm New Password"
              type="password"
              value={formData.confirmPassword}
              onChange={(value) => handleInputChange('confirmPassword', value)}
              error={errors.confirmPassword}
              placeholder="Confirm your new password"
              required
            />

            <Button
              type="submit"
              loading={isLoading}
              disabled={isLoading}
            >
              Update Password
            </Button>
          </form>
        </Card>
      </div>
    </Layout>
  );
};

export default Profile;