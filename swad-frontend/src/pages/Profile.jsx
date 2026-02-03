import { useAuth } from "../context/AuthContext";
import { Helmet } from "react-helmet-async";

/* ======================================================
   PROFILE — User Profile Management
   View and edit user profile information
====================================================== */

export default function Profile() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="text-6xl">🔒</div>
          <h1 className="text-2xl font-bold text-foreground">Access Denied</h1>
          <p className="text-muted-foreground">Please sign in to view your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>My Profile | Swad of Tamil</title>
        <meta name="description" content="Manage your Swad of Tamil profile and preferences" />
      </Helmet>

      <div className="min-h-screen bg-background text-foreground">
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Welcome back{(user?.name || user?.username) ? `, ${user.name || user.username}` : ''}!</h1>
            <p className="text-muted-foreground">Manage your account information and preferences</p>
          </div>

          {/* Profile Card */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center text-2xl font-bold text-accent-foreground">
                {(user?.name || user?.username || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-semibold">{user?.name || user?.username || 'Swad of Tamil Customer'}</h2>
                <p className="text-muted-foreground">{user?.email || user?.username ? `${user.username}@swadoftamil.com` : 'customer@swadoftamil.com'}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Member since {user?.date_joined ? new Date(user.date_joined).toLocaleDateString('en-IN', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  }) : new Date().toLocaleDateString('en-IN', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>

            {/* Profile Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Account Information</h3>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Username</label>
                    <p className="text-foreground">{user?.username || 'customer_' + (user?.id || '001')}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="text-foreground">{user?.email || `${user?.username || 'customer_' + (user?.id || '001')}@swadoftamil.com`}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Phone</label>
                    <p className="text-foreground">{user?.phone || '+91 XXXXX XXXXX'}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Customer ID</label>
                    <p className="text-foreground font-mono">#{user?.id || '001'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Preferences</h3>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Theme</label>
                    <p className="text-foreground">Automatic (System)</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Notifications</label>
                    <p className="text-foreground">Order updates • Promotions</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Language</label>
                    <p className="text-foreground">English • हिंदी</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Preferred Location</label>
                    <p className="text-foreground">Chandigarh, India</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 mt-8 pt-6 border-t border-border">
              <button className="px-6 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors">
                Edit Profile
              </button>
              <button className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors">
                Change Password
              </button>
              <button className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors">
                Address Book
              </button>
              <button className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors">
                Loyalty Points
              </button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="mt-8 bg-card border border-border rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="text-lg">📦</div>
                <div className="flex-1">
                  <p className="font-medium">Idli Sambar Combo Order</p>
                  <p className="text-sm text-muted-foreground">Solo Box • ₹120 • Sector 23C</p>
                </div>
                <div className="text-sm text-muted-foreground">2 days ago</div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="text-lg">⭐</div>
                <div className="flex-1">
                  <p className="font-medium">Review Submitted</p>
                  <p className="text-sm text-muted-foreground">Rated 5 stars for "Authentic Tamil taste"</p>
                </div>
                <div className="text-sm text-muted-foreground">1 week ago</div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="text-lg">🎁</div>
                <div className="flex-1">
                  <p className="font-medium">Loyalty Points Earned</p>
                  <p className="text-sm text-muted-foreground">+50 points for regular customer</p>
                </div>
                <div className="text-sm text-muted-foreground">2 weeks ago</div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="text-lg">🛒</div>
                <div className="flex-1">
                  <p className="font-medium">Family Box Order</p>
                  <p className="text-sm text-muted-foreground">Sharing Box • ₹240 • Morning delivery</p>
                </div>
                <div className="text-sm text-muted-foreground">3 weeks ago</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}