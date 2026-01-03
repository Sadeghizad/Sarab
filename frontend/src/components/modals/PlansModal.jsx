import React from 'react';
import { useModal } from '../../context/ModalContext';
import { useAuth } from '../../context/AuthContext';

export default function SettingsModal() {
  const { modals, closeModal } = useModal();
  const { logout } = useAuth();

  if (!modals.settings) return null;

  const handleClose = (e) => {
    if (e.target === e.currentTarget) {
      closeModal('settings');
    }
  };


  return (
    <div 
      className="modal-overlay"
      onClick={handleClose}
      style={{ display: modals.settings ? 'flex' : 'none' }}

    >
      <div className="modal-content" style={{ width: '90%', maxWidth: '1100px', height: '90vh', maxHeight: '800px' }}>
        <button className="close-modal" onClick={() => closeModal('plans')}>&times;</button>
        
        <div className="modal-header">
          <h2 className="modal-title">Choose Your Plan</h2>
          <p className="modal-subtitle">Unlock advanced AI capabilities for your creative workflow. All plans include 7-day free trial.</p>
        </div>
        
        <div className="pricing-row">
          {/* Basic Plan */}
          <div className="plan-card">
            <div className="plan-name">Basic</div>
            <div className="your-plan">Your Plan</div>
            <div className="price-container">
              <div className="price"><span className="monthly">R$0.0</span> / Month</div>
              <div className="yearly">Free forever</div>
            </div>
            <button className="subscribe-btn" disabled>Current Plan</button>
            <ul className="features">
              <li><strong>300</strong> credits monthly</li>
              <li>Model generation privileges</li>
              <li>1 trial generation with Tripo v3.0 Ultra</li>
              <li>1 concurrent task</li>
              <li>1-day history record saved</li>
              <li>20 models stored</li>
              <li>15 model downloads / month</li>
              <li>Limited queue priority</li>
              <li>Public models, under CC BY 4.0 license</li>
            </ul>
          </div>
          
          {/* Professional Plan */}
          <div className="plan-card popular">
            <div className="plan-name">Professional <span className="popular-badge">POPULAR</span></div>
            <div className="price-container">
              <div className="price"><span className="monthly">R$88.0</span> / Month</div>
              <div className="yearly">R$1056.00/Year</div>
            </div>
            <button className="subscribe-btn popular">Subscribe</button>
            <ul className="features">
              <li><strong>3000</strong> credits monthly</li>
              <li>Model generation privileges</li>
              <li>Model generation with Tripo v3.0 Ultra</li>
              <li>10 concurrent tasks</li>
              <li>7-day history record saved</li>
              <li>60 models stored</li>
              <li>Unlimited model downloads / month</li>
              <li>Top queue priority</li>
              <li>Private models, commercially use available</li>
            </ul>
          </div>
          
          {/* Advanced Plan */}
          <div className="plan-card">
            <div className="plan-name">Advanced</div>
            <div className="price-container">
              <div className="price"><span className="monthly">R$220.0</span> / Month</div>
              <div className="yearly">R$2640.00/Year</div>
            </div>
            <button className="subscribe-btn">Subscribe</button>
            <ul className="features">
              <li><strong>8000</strong> credits monthly</li>
              <li>Model generation privileges</li>
              <li>Model generation with Tripo v3.0 Ultra</li>
              <li>15 concurrent tasks</li>
              <li>30-day history record saved</li>
              <li>200 models stored</li>
              <li>Unlimited model downloads / month</li>
              <li>Top queue priority</li>
              <li>Private models, commercially use available</li>
            </ul>
          </div>
          
          {/* Premium Plan */}
          <div className="plan-card">
            <div className="plan-name">Premium</div>
            <div className="price-container">
              <div className="price"><span className="monthly">R$616.0</span> / Month</div>
              <div className="yearly">R$7392.00/Year</div>
            </div>
            <button className="subscribe-btn">Subscribe</button>
            <ul className="features">
              <li><strong>25000</strong> credits monthly</li>
              <li>Model generation privileges</li>
              <li>Model generation with Tripo v3.0 Ultra</li>
              <li>20 concurrent tasks</li>
              <li>Permanent history record saved</li>
              <li>Unlimited models stored</li>
              <li>Unlimited model downloads / month</li>
              <li>Top queue priority</li>
              <li>Private models, commercially use available</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}