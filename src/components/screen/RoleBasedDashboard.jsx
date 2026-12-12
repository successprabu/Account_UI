import { Navigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import DashboardUser from './DashboardUser';
import DashboardAdmin from './DashboardAdmin';
import ProtectedRoute from '../common/ProtectedRoute';
import DashboardMahal from './DashboardMahal';
import ConstructionDashboard from './construction/ConstructionDashboard';
import PlanReminder from '../billing/PlanReminder';
import { MahalPlanBanner, MoitechPlanBanner } from '../billing/PlanLimit';

const RoleBasedDashboard = () => {
  const user = JSON.parse(localStorage.getItem('user'));

  if (!user) {
    // Redirect to login if user is not authenticated
    return <Navigate to="/login" />;
  }

  switch (user.userType) {
    case 'SU':
      return (
        <ProtectedRoute allowedRoles={['SU']}>
          <Dashboard />
        </ProtectedRoute>
      );
    case 'AU':
      return (
        <ProtectedRoute allowedRoles={['AU']}>
          <MoitechPlanBanner />
          <DashboardAdmin />
        </ProtectedRoute>
      );
    case 'NU':
      return (
        <ProtectedRoute allowedRoles={['NU']}>
          <MoitechPlanBanner />
          <DashboardUser />
        </ProtectedRoute>
      );
      case 'MU':
      case 'MS':
        return (
          <ProtectedRoute allowedRoles={['MU', 'MS']}>
            {user.userType === 'MU' && <PlanReminder userType="MU" />}
            {(user.userType === 'MU' || user.userType === 'MS') && <MahalPlanBanner />}
            <DashboardMahal />
          </ProtectedRoute>
          
        );
    case 'CU':
      return (
        <ProtectedRoute allowedRoles={['CU']}>
          <ConstructionDashboard />
        </ProtectedRoute>
      );
    default:
      // Redirect to unauthorized page if user type is not recognized
      return <Navigate to="/unauthorized" />;
  }
};

export default RoleBasedDashboard;
