

import { Routes, Route } from 'react-router-dom'
import App from '../App.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import RegisterPage from '../pages/auth/RegisterPage.jsx'
import DashboardPage from '../pages/dashboard/DashboardPage.jsx'
import DestinationsPage from '../pages/destinations/DestinationsPage.jsx'
import DestinationDetailsPage from '../pages/destinations/DestinationDetailsPage.jsx'
import AITravelAssistantPage from '../pages/assistant/AITravelAssistantPage.jsx'
import ProtectedRoute from '../components/common/ProtectedRoute.jsx'
import HostDashboardPage from '../pages/host/HostDashboardPage.jsx'
import CreateAccommodationPage from '../pages/host/CreateAccommodationPage.jsx'
import EditAccommodationPage from '../pages/host/EditAccommodationPage.jsx'
import AccommodationRoomsPage from '../pages/host/AccommodationRoomsPage.jsx'
import HostApplicationPage from '../pages/host/HostApplicationPage.jsx'
import CreateRoomPage from '../pages/host/CreateRoomPage.jsx'
import EditRoomPage from '../pages/host/EditRoomPage.jsx'
import RoomAvailabilityPage from '../pages/host/RoomAvailabilityPage.jsx'
import PendingAccommodationsPage from '../pages/admin/PendingAccommodationsPage.jsx'
import HostApplicationsPage from '../pages/admin/HostApplicationsPage.jsx'
import RestaurantsManagementPage from '../pages/admin/RestaurantsManagementPage.jsx'
import ExplorePage from '../pages/explore/ExplorePage.jsx'
import BookingPage from '../pages/booking/BookingPage.jsx'
import PaymentPage from '../pages/payment/PaymentPage.jsx'
import PropertyReviewsPage from '../pages/reviews/PropertyReviewsPage.jsx'
import RestaurantsPage from '../pages/restaurants/RestaurantsPage.jsx'
import RestaurantDetailsPage from '../pages/restaurants/RestaurantDetailsPage.jsx'

function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<App />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<RegisterPage />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/booking" element={<BookingPage />} />
      <Route path="/payment" element={<PaymentPage />} />
      <Route path="/ai-assistant" element={<AITravelAssistantPage />} />
      <Route path="/reviews/:id" element={<PropertyReviewsPage />} />

      {/* Destination routes */}
      <Route path="/destinations" element={<DestinationsPage />} />
      <Route path="/destinations/:slug" element={<DestinationDetailsPage />} />

      {/* Restaurant routes */}
      <Route path="/restaurants" element={<RestaurantsPage />} />
      <Route path="/restaurants/:id" element={<RestaurantDetailsPage />} />

      {/* Authenticated user routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/become-a-host" element={<HostApplicationPage />} />
      </Route>

      <Route path="/dashboard" element={<DashboardPage />} />

      {/* Host-only routes */}
      <Route element={<ProtectedRoute allowedRole="host" />}>
        <Route path="/host" element={<HostDashboardPage />} />
        <Route
          path="/host/accommodations/new"
          element={<CreateAccommodationPage />}
        />
        <Route
          path="/host/accommodations/:id/edit"
          element={<EditAccommodationPage />}
        />
        <Route
          path="/host/accommodations/:accommodationId/rooms/new"
          element={<CreateRoomPage />}
        />
        <Route
          path="/host/accommodations/:accommodationId/rooms"
          element={<AccommodationRoomsPage />}
        />
        <Route
          path="/host/rooms/:roomId/edit"
          element={<EditRoomPage />}
        />
        <Route
          path="/host/rooms/:roomId/availability"
          element={<RoomAvailabilityPage />}
        />
      </Route>

      {/* Admin-only routes */}
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route
          path="/admin/accommodations"
          element={<PendingAccommodationsPage />}
        />
        <Route
          path="/admin/host-applications"
          element={<HostApplicationsPage />}
        />
        <Route
          path="/admin/restaurants"
          element={<RestaurantsManagementPage />}
        />
      </Route>
    </Routes>
  )
}

export default AppRouter
