// React import not required with new JSX transform
import { Link } from 'react-router-dom';
import { ChefHat, Calendar, Users, Star, ArrowRight, Phone, Mail, MapPin } from 'lucide-react';
import { buildImageUrl } from '../utils/api';

function HomePage() {
  const features = [
    {
      icon: <ChefHat className="w-8 h-8" />,
      title: "Exquisite Dining",
      description: "Experience culinary excellence with our carefully crafted menu featuring fresh, locally sourced ingredients."
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: "Easy Reservations",
      description: "Book your table or room effortlessly with our streamlined reservation system."
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Event Planning",
      description: "Host memorable events with our comprehensive event management and catering services."
    },
    {
      icon: <Star className="w-8 h-8" />,
      title: "Premium Experience",
      description: "Enjoy exceptional service and ambiance that makes every visit special."
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      rating: 5,
      comment: "Absolutely amazing experience! The food was incredible and the service was impeccable.",
      image: "https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2"
    },
    {
      name: "Michael Chen",
      rating: 5,
      comment: "Perfect venue for our corporate event. Everything was handled professionally.",
      image: "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2"
    },
    {
      name: "Emma Davis",
      rating: 5,
      comment: "The reservation system is so convenient and the food quality is consistently excellent.",
      image: "https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
          style={{
            backgroundImage: "url('https://images.pexels.com/photos/1581384/pexels-photo-1581384.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=2')"
          }}
        ></div>
        <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Welcome to
            <span className="block bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              RestaurantHub
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-200 max-w-2xl mx-auto">
            Experience exceptional dining, seamless reservations, and memorable events all in one place
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/menu" 
              className="inline-flex items-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors group"
            >
              Explore Menu
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              to="/order" 
              className="inline-flex items-center px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-gray-900 transition-colors"
            >
              Order Now
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose RestaurantHub?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We combine culinary excellence with modern technology to provide an unmatched dining experience
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="text-center p-6 rounded-xl hover:shadow-lg transition-shadow border border-gray-100 hover:border-blue-200 group"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-lg mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Get Started</h2>
            <p className="text-xl text-gray-600">Choose what you'd like to do today</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Link 
              to="/menu" 
              className="block p-8 bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow border-2 border-transparent hover:border-blue-200 group"
            >
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 text-blue-600 rounded-full mb-6 group-hover:bg-blue-100 transition-colors">
                  <ChefHat className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Browse Menu</h3>
                <p className="text-gray-600 mb-6">Discover our delicious dishes and place your order</p>
                <span className="inline-flex items-center text-blue-600 font-semibold group-hover:text-blue-700">
                  View Menu <ArrowRight className="ml-2 w-4 h-4" />
                </span>
              </div>
            </Link>
            
            <Link 
              to="/login" 
              className="block p-8 bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow border-2 border-transparent hover:border-emerald-200 group"
            >
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full mb-6 group-hover:bg-emerald-100 transition-colors">
                  <Calendar className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Make Reservation</h3>
                <p className="text-gray-600 mb-6">Book your table or room for the perfect dining experience</p>
                <span className="inline-flex items-center text-emerald-600 font-semibold group-hover:text-emerald-700">
                  Reserve Now <ArrowRight className="ml-2 w-4 h-4" />
                </span>
              </div>
            </Link>
            
            <Link 
              to="/login" 
              className="block p-8 bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow border-2 border-transparent hover:border-orange-200 group"
            >
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-50 text-orange-600 rounded-full mb-6 group-hover:bg-orange-100 transition-colors">
                  <Users className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Plan Event</h3>
                <p className="text-gray-600 mb-6">Organize memorable events with our comprehensive packages</p>
                <span className="inline-flex items-center text-orange-600 font-semibold group-hover:text-orange-700">
                  Plan Event <ArrowRight className="ml-2 w-4 h-4" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">What Our Customers Say</h2>
            <p className="text-xl text-gray-600">Read reviews from our satisfied customers</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center mb-4">
                  <img 
                    src={buildImageUrl(testimonial.image)} 
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover mr-4"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <div className="flex items-center">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 italic">"{testimonial.comment}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Get In Touch</h2>
            <p className="text-xl text-gray-300">We'd love to hear from you</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-lg mb-4">
                <Phone className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Phone</h3>
              <p className="text-gray-300">+1 (555) 123-4567</p>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-lg mb-4">
                <Mail className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Email</h3>
              <p className="text-gray-300">info@restauranthub.com</p>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-600 rounded-lg mb-4">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Location</h3>
              <p className="text-gray-300">123 Culinary Street, Food City</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;