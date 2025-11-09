import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './LeadForm.css';

const LeadForm = ({ onLeadSubmitted, employeeNumber }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    id_number: '',
    phone: '',
    email: '',
    product_id: '',
    relationship: '',
    created_by: employeeNumber || '',
    comments: ''
  });
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      if (response.data && response.data.length > 0) {
        setProducts(response.data);
      } else {
        console.error('No products found');
        setMessage({ type: 'error', text: 'לא נמצאו מוצרים. אנא רענן את הדף.' });
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setMessage({ type: 'error', text: 'שגיאה בטעינת המוצרים. אנא ודא שהשרת רץ.' });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.first_name.trim()) {
      setMessage({ type: 'error', text: 'שם פרטי חובה' });
      return false;
    }
    if (!formData.last_name.trim()) {
      setMessage({ type: 'error', text: 'שם משפחה חובה' });
      return false;
    }
    if (!formData.product_id) {
      setMessage({ type: 'error', text: 'יש לבחור מוצר' });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // הכנת הנתונים לשליחה
      const submitData = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        id_number: formData.id_number ? formData.id_number.trim() : null,
        phone: formData.phone ? formData.phone.trim() : null,
        email: formData.email ? formData.email.trim() : null,
        relationship: formData.relationship || null,
        product_id: parseInt(formData.product_id),
        created_by: employeeNumber || null
      };

      console.log('Submitting lead:', submitData);

      const response = await axios.post('/api/leads', submitData);
      
      if (response.data && response.data.success) {
        // איפוס הטופס
        setFormData({
          first_name: '',
          last_name: '',
          id_number: '',
          phone: '',
          email: '',
          product_id: '',
          relationship: '',
          created_by: employeeNumber || '',
          comments: ''
        });

        // הצגת פופאפ הצלחה
        setShowSuccessModal(true);

        if (onLeadSubmitted) {
          onLeadSubmitted();
        }

        // סגירת הפופאפ אחרי 4 שניות
        setTimeout(() => {
          setShowSuccessModal(false);
        }, 4000);
      }
    } catch (error) {
      console.error('Error submitting lead:', error);
      console.error('Error response:', error.response);
      let errorMessage = 'שגיאה ביצירת הליד. אנא נסה שוב.';
      
      if (error.response) {
        errorMessage = error.response.data?.error || errorMessage;
      } else if (error.request) {
        errorMessage = 'לא ניתן להתחבר לשרת. אנא ודא שהשרת רץ.';
      }
      
      setMessage({ 
        type: 'error', 
        text: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lead-form-container">
      <div className="form-card">
        <h2>העברת ליד חדש</h2>
        <p className="form-description">מלא את הפרטים למטה והעבר את הליד לטיפול</p>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="first_name">שם פרטי *</label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
                placeholder="שם פרטי"
              />
            </div>

            <div className="form-group">
              <label htmlFor="last_name">שם משפחה *</label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
                placeholder="שם משפחה"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="id_number">תעודת זהות</label>
            <input
              type="text"
              id="id_number"
              name="id_number"
              value={formData.id_number}
              onChange={handleChange}
                placeholder="מספר ת.ז"
              maxLength="9"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">טלפון (של הלקוח)</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
                placeholder="מספר טלפון"
            />
          </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="product_id">סוג ביטוח *</label>
                  <select
                    id="product_id"
                    name="product_id"
                    value={formData.product_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">בחר</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="relationship">קשר ללקוח</label>
                  <select
                    id="relationship"
                    name="relationship"
                    value={formData.relationship}
                    onChange={handleChange}
                  >
                    <option value="">בחר</option>
                    <option value="אבא">אבא</option>
                    <option value="אמא">אמא</option>
                    <option value="אח">אח</option>
                    <option value="אחות">אחות</option>
                    <option value="בן זוג">בן זוג</option>
                    <option value="בת זוג">בת זוג</option>
                    <option value="אחר">אחר</option>
                  </select>
                </div>
              </div>

              <div className="form-group full-width">
            <label htmlFor="comments">הערות</label>
            <textarea
              id="comments"
              name="comments"
              value={formData.comments || ''}
              onChange={handleChange}
              placeholder="הוסף הערות..."
            />
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'שולח...' : 'שלח ליד'}
          </button>
        </form>

        {showSuccessModal && (
          <div className="success-modal-overlay" onClick={() => setShowSuccessModal(false)}>
            <div className="success-modal" onClick={(e) => e.stopPropagation()}>
              <div className="success-icon">✨</div>
              <h2>תודה רבה!</h2>
              <p>הליד שלך הועבר לטיפול בהצלחה</p>
              <p className="success-subtext">ניתן לעקוב אחר מצב הליד שלך בדשבורד</p>
              <button className="modal-close-btn" onClick={() => setShowSuccessModal(false)}>
                סגור
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadForm;

