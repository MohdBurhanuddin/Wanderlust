// import "./agentRegister.css"; // Import your CSS file here
// import React, { useState } from "react";
// import {
//   User,
//   Mail,
//   Lock,
//   MapPin,
//   Phone,
//   Briefcase,
//   Globe,
//   Camera,
//   CheckCircle,
//   AlertCircle,
// } from "lucide-react";

// const AgentRegistration = () => {
//   // Form state
//   const [formData, setFormData] = useState({
//     username: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//     city: "",
//     phone: "",
//     experience: "",
//     languages: [],
//     specialties: [],
//     bio: "",
//     profileImage: null,
//   });

//   // UI state
//   const [errors, setErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [registrationSuccess, setRegistrationSuccess] = useState(false);
//   const [imagePreview, setImagePreview] = useState(null);

//   // Available options
//   const availableLanguages = [
//     "English",
//     "Spanish",
//     "French",
//     "German",
//     "Italian",
//     "Chinese",
//     "Japanese",
//     "Arabic",
//     "Russian",
//     "Portuguese",
//   ];

//   const availableSpecialties = [
//     "Adventure Travel",
//     "Luxury Travel",
//     "Budget Travel",
//     "Family Vacations",
//     "Honeymoons",
//     "Cultural Tours",
//     "Eco Tourism",
//     "Cruises",
//     "Beach Vacations",
//     "City Breaks",
//   ];

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData({
//       ...formData,
//       [name]: value,
//     });

//     // Clear error when user types
//     if (errors[name]) {
//       setErrors({
//         ...errors,
//         [name]: "",
//       });
//     }
//   };

//   const handleLanguageToggle = (language) => {
//     setFormData({
//       ...formData,
//       languages: formData.languages.includes(language)
//         ? formData.languages.filter((lang) => lang !== language)
//         : [...formData.languages, language],
//     });
//   };

//   const handleSpecialtyToggle = (specialty) => {
//     setFormData({
//       ...formData,
//       specialties: formData.specialties.includes(specialty)
//         ? formData.specialties.filter((spec) => spec !== specialty)
//         : [...formData.specialties, specialty],
//     });
//   };

//   const handleImageChange = (e) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       setFormData({
//         ...formData,
//         profileImage: file,
//       });

//       // Create preview
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setImagePreview(reader.result);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const validateForm = () => {
//     const formErrors = {};
//     let isValid = true;

//     // Account validation
//     if (!formData.username.trim()) {
//       formErrors.username = "Username is required";
//       isValid = false;
//     }

//     if (!formData.email.trim()) {
//       formErrors.email = "Email is required";
//       isValid = false;
//     } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
//       formErrors.email = "Email is invalid";
//       isValid = false;
//     }

//     if (!formData.password) {
//       formErrors.password = "Password is required";
//       isValid = false;
//     } else if (formData.password.length < 6) {
//       formErrors.password = "Password must be at least 6 characters";
//       isValid = false;
//     }

//     if (formData.password !== formData.confirmPassword) {
//       formErrors.confirmPassword = "Passwords do not match";
//       isValid = false;
//     }

//     // Personal validation
//     if (!formData.city.trim()) {
//       formErrors.city = "City is required";
//       isValid = false;
//     }

//     if (!formData.phone.trim()) {
//       formErrors.phone = "Phone number is required";
//       isValid = false;
//     }

//     if (!formData.experience.trim()) {
//       formErrors.experience = "Experience is required";
//       isValid = false;
//     } else if (
//       isNaN(Number(formData.experience)) ||
//       Number.parseInt(formData.experience) < 0
//     ) {
//       formErrors.experience = "Experience must be a positive number";
//       isValid = false;
//     }

//     // Professional validation
//     if (formData.languages.length === 0) {
//       formErrors.languages = "Select at least one language";
//       isValid = false;
//     }

//     if (formData.specialties.length === 0) {
//       formErrors.specialties = "Select at least one specialty";
//       isValid = false;
//     }

//     if (!formData.bio.trim()) {
//       formErrors.bio = "Bio is required";
//       isValid = false;
//     } else if (formData.bio.length < 50) {
//       formErrors.bio = "Bio should be at least 50 characters";
//       isValid = false;
//     }

//     setErrors(formErrors);
//     return isValid;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!validateForm()) return;

//     setIsSubmitting(true);

//     try {
//       // Create the data object to send
//       const agentData = {
//         username: formData.username,
//         email: formData.email,
//         password: formData.password,
//         confirmPassword: formData.confirmPassword,
//         city: formData.city,
//         phone: formData.phone,
//         experience: formData.experience, // This will be parsed to experienceYears on the server
//         languages: formData.languages, // This will be mapped to languagesSpoken on the server
//         specialties: formData.specialties,
//         bio: formData.bio,
//       };

//       // Send registration request
//       const response = await fetch("/api/auth/registerAgent", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(agentData),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Registration failed");
//       }

//       // Registration successful
//       setRegistrationSuccess(true);

//       // Redirect to login after 3 seconds
//       setTimeout(() => {
//         window.location.href = "/login";
//       }, 3000);
//     } catch (error) {
//       console.error("Registration error:", error);
//       setErrors({
//         ...errors,
//         submit: error.message || "Registration failed. Please try again.",
//       });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (registrationSuccess) {
//     return (
//       <div className="success-message">
//         <CheckCircle className="success-icon" />
//         <h2>Registration Successful!</h2>
//         <p>
//           Your travel agent account has been created successfully. You will be
//           redirected to the login page shortly.
//         </p>
//         <div className="redirecting">
//           <span>Redirecting...</span>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="registration-container">
//       <div className="registration-header">
//         <h1>Become a Travel Agent</h1>
//         <p>Join our network of professional travel agents</p>
//       </div>

//       <div className="registration-card">
//         <form onSubmit={handleSubmit}>
//           <div className="form-content">
//             {/* Profile Image */}
//             <div className="profile-image-container">
//               <div className="profile-image">
//                 {imagePreview ? (
//                   <img
//                     src={imagePreview || "/placeholder.svg"}
//                     alt="Profile preview"
//                     className="preview-image"
//                   />
//                 ) : (
//                   <Camera className="camera-icon" />
//                 )}
//               </div>
//               <label className="upload-button">
//                 <Camera className="upload-icon" />
//                 <input
//                   type="file"
//                   accept="image/*"
//                   onChange={handleImageChange}
//                   className="hidden-input"
//                 />
//               </label>
//             </div>

//             {/* Account Information */}
//             <div className="form-section">
//               <h2 className="section-title">Account Information</h2>

//               <div className="form-fields">
//                 <div className="form-field">
//                   <label htmlFor="username">Username</label>
//                   <div className="input-container">
//                     <User className="input-icon" />
//                     <input
//                       id="username"
//                       name="username"
//                       value={formData.username}
//                       onChange={handleChange}
//                       placeholder="Your username"
//                       className={errors.username ? "input-error" : ""}
//                     />
//                   </div>
//                   {errors.username && (
//                     <p className="error-message">{errors.username}</p>
//                   )}
//                 </div>

//                 <div className="form-field">
//                   <label htmlFor="email">Email</label>
//                   <div className="input-container">
//                     <Mail className="input-icon" />
//                     <input
//                       id="email"
//                       name="email"
//                       type="email"
//                       value={formData.email}
//                       onChange={handleChange}
//                       placeholder="Your email address"
//                       className={errors.email ? "input-error" : ""}
//                     />
//                   </div>
//                   {errors.email && (
//                     <p className="error-message">{errors.email}</p>
//                   )}
//                 </div>

//                 <div className="form-row">
//                   <div className="form-field">
//                     <label htmlFor="password">Password</label>
//                     <div className="input-container">
//                       <Lock className="input-icon" />
//                       <input
//                         id="password"
//                         name="password"
//                         type="password"
//                         value={formData.password}
//                         onChange={handleChange}
//                         placeholder="Password"
//                         className={errors.password ? "input-error" : ""}
//                       />
//                     </div>
//                     {errors.password && (
//                       <p className="error-message">{errors.password}</p>
//                     )}
//                   </div>

//                   <div className="form-field">
//                     <label htmlFor="confirmPassword">Confirm</label>
//                     <div className="input-container">
//                       <Lock className="input-icon" />
//                       <input
//                         id="confirmPassword"
//                         name="confirmPassword"
//                         type="password"
//                         value={formData.confirmPassword}
//                         onChange={handleChange}
//                         placeholder="Confirm"
//                         className={errors.confirmPassword ? "input-error" : ""}
//                       />
//                     </div>
//                     {errors.confirmPassword && (
//                       <p className="error-message">{errors.confirmPassword}</p>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Personal & Professional Information */}
//             <div className="form-section">
//               <h2 className="section-title">Personal & Professional Details</h2>

//               <div className="form-row">
//                 <div className="form-field">
//                   <label htmlFor="city">City</label>
//                   <div className="input-container">
//                     <MapPin className="input-icon" />
//                     <input
//                       id="city"
//                       name="city"
//                       value={formData.city}
//                       onChange={handleChange}
//                       placeholder="Your city"
//                       className={errors.city ? "input-error" : ""}
//                     />
//                   </div>
//                   {errors.city && (
//                     <p className="error-message">{errors.city}</p>
//                   )}
//                 </div>

//                 <div className="form-field">
//                   <label htmlFor="phone">Phone</label>
//                   <div className="input-container">
//                     <Phone className="input-icon" />
//                     <input
//                       id="phone"
//                       name="phone"
//                       value={formData.phone}
//                       onChange={handleChange}
//                       placeholder="Phone number"
//                       className={errors.phone ? "input-error" : ""}
//                     />
//                   </div>
//                   {errors.phone && (
//                     <p className="error-message">{errors.phone}</p>
//                   )}
//                 </div>
//               </div>

//               <div className="form-field">
//                 <label htmlFor="experience">Years of Experience</label>
//                 <div className="input-container">
//                   <Briefcase className="input-icon" />
//                   <input
//                     id="experience"
//                     name="experience"
//                     type="number"
//                     min="0"
//                     value={formData.experience}
//                     onChange={handleChange}
//                     placeholder="Years of experience"
//                     className={errors.experience ? "input-error" : ""}
//                   />
//                 </div>
//                 {errors.experience && (
//                   <p className="error-message">{errors.experience}</p>
//                 )}
//               </div>

//               <div className="form-field">
//                 <label>Languages Spoken</label>
//                 <div className="tags-container">
//                   {availableLanguages.map((language) => (
//                     <button
//                       key={language}
//                       type="button"
//                       className={`tag ${
//                         formData.languages.includes(language)
//                           ? "tag-selected"
//                           : ""
//                       }`}
//                       onClick={() => handleLanguageToggle(language)}
//                     >
//                       {language}
//                     </button>
//                   ))}
//                 </div>
//                 {errors.languages && (
//                   <p className="error-message">{errors.languages}</p>
//                 )}
//               </div>

//               <div className="form-field">
//                 <label>Specialties</label>
//                 <div className="tags-container">
//                   {availableSpecialties.map((specialty) => (
//                     <button
//                       key={specialty}
//                       type="button"
//                       className={`tag ${
//                         formData.specialties.includes(specialty)
//                           ? "tag-selected"
//                           : ""
//                       }`}
//                       onClick={() => handleSpecialtyToggle(specialty)}
//                     >
//                       {specialty}
//                     </button>
//                   ))}
//                 </div>
//                 {errors.specialties && (
//                   <p className="error-message">{errors.specialties}</p>
//                 )}
//               </div>

//               <div className="form-field">
//                 <label htmlFor="bio">Bio</label>
//                 <textarea
//                   id="bio"
//                   name="bio"
//                   value={formData.bio}
//                   onChange={handleChange}
//                   placeholder="Tell us about yourself and your experience as a travel agent..."
//                   rows={4}
//                   className={errors.bio ? "textarea-error" : ""}
//                 />
//                 <p className="char-count">
//                   {formData.bio.length}/300 characters (minimum 50)
//                 </p>
//                 {errors.bio && <p className="error-message">{errors.bio}</p>}
//               </div>
//             </div>

//             {/* Error message */}
//             {errors.submit && (
//               <div className="submit-error">
//                 <AlertCircle className="error-icon" />
//                 <span>{errors.submit}</span>
//               </div>
//             )}
//           </div>

//           <div className="form-footer">
//             <button
//               type="submit"
//               className="submit-button"
//               disabled={isSubmitting}
//             >
//               {isSubmitting ? (
//                 <>
//                   <div className="spinner"></div>
//                   Registering...
//                 </>
//               ) : (
//                 "Register as Agent"
//               )}
//             </button>

//             <p className="login-link">
//               Already have an account? <a href="/">Sign in</a>
//             </p>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default AgentRegistration;
import "./agentRegister.css";
import React, { useState } from "react";
import {
  User,
  Mail,
  Lock,
  MapPin,
  Phone,
  Briefcase,
  Globe,
  Camera,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const AgentRegistration = () => {
  // Form state
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    city: "",
    phone: "",
    experience: "",
    languages: [],
    specialties: [],
    bio: "",
    profileImage: null,
    // New fields
    price: {
      amount: "",
      currency: "USD",
      description: "per day",
    },
    location: {
      country: "",
      state: "",
      city: "",
    },
  });

  // UI state
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  // Available options
  const availableLanguages = [
    "English",
    "Spanish",
    "French",
    "German",
    "Italian",
    "Chinese",
    "Japanese",
    "Arabic",
    "Russian",
    "Portuguese",
  ];

  const availableSpecialties = [
    "Adventure Travel",
    "Luxury Travel",
    "Budget Travel",
    "Family Vacations",
    "Honeymoons",
    "Cultural Tours",
    "Eco Tourism",
    "Cruises",
    "Beach Vacations",
    "City Breaks",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    // Clear error when user types
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleLanguageToggle = (language) => {
    setFormData({
      ...formData,
      languages: formData.languages.includes(language)
        ? formData.languages.filter((lang) => lang !== language)
        : [...formData.languages, language],
    });
  };

  const handleSpecialtyToggle = (specialty) => {
    setFormData({
      ...formData,
      specialties: formData.specialties.includes(specialty)
        ? formData.specialties.filter((spec) => spec !== specialty)
        : [...formData.specialties, specialty],
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({
        ...formData,
        profileImage: file,
      });

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const formErrors = {};
    let isValid = true;

    // Account validation
    if (!formData.username.trim()) {
      formErrors.username = "Username is required";
      isValid = false;
    }

    if (!formData.email.trim()) {
      formErrors.email = "Email is required";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      formErrors.email = "Email is invalid";
      isValid = false;
    }

    if (!formData.password) {
      formErrors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 6) {
      formErrors.password = "Password must be at least 6 characters";
      isValid = false;
    }

    if (formData.password !== formData.confirmPassword) {
      formErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    // Personal validation
    if (!formData.city.trim()) {
      formErrors.city = "City is required";
      isValid = false;
    }

    if (!formData.phone.trim()) {
      formErrors.phone = "Phone number is required";
      isValid = false;
    }

    if (!formData.experience.trim()) {
      formErrors.experience = "Experience is required";
      isValid = false;
    } else if (
      isNaN(Number(formData.experience)) ||
      Number.parseInt(formData.experience) < 0
    ) {
      formErrors.experience = "Experience must be a positive number";
      isValid = false;
    }

    // Professional validation
    if (formData.languages.length === 0) {
      formErrors.languages = "Select at least one language";
      isValid = false;
    }

    if (formData.specialties.length === 0) {
      formErrors.specialties = "Select at least one specialty";
      isValid = false;
    }

    if (!formData.bio.trim()) {
      formErrors.bio = "Bio is required";
      isValid = false;
    } else if (formData.bio.length < 50) {
      formErrors.bio = "Bio should be at least 50 characters";
      isValid = false;
    }

    // Price validation
    if (!formData.price.amount) {
      formErrors.priceAmount = "Price amount is required";
      isValid = false;
    } else if (
      isNaN(Number(formData.price.amount)) ||
      Number(formData.price.amount) <= 0
    ) {
      formErrors.priceAmount = "Price must be a positive number";
      isValid = false;
    }

    // Location validation
    if (!formData.location.country.trim()) {
      formErrors.country = "Country is required";
      isValid = false;
    }
    if (!formData.location.state.trim()) {
      formErrors.state = "State is required";
      isValid = false;
    }
    if (!formData.location.city.trim()) {
      formErrors.locationCity = "City is required";
      isValid = false;
    }

    setErrors(formErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Create the data object to send
      const agentData = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        // confirmPassword: formData.confirmPassword,
        role: "agent", // Adding the static role
        // city: formData.city,
        phone: formData.phone,
        experience: formData.experience,
        languages: formData.languages,
        specialties: formData.specialties,
        bio: formData.bio,
        price: {
          amount: Number(formData.price.amount),
          currency: formData.price.currency,
          description: formData.price.description,
        },
        location: {
          country: formData.location.country,
          state: formData.location.state,
          city: formData.location.city,
        },
      };

      // Send registration request
      const response = await fetch("/api/auth/registerAgent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(agentData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      // Registration successful
      setRegistrationSuccess(true);

      // Redirect to login after 3 seconds
      setTimeout(() => {
        window.location.href = "/login";
      }, 3000);
    } catch (error) {
      console.error("Registration error:", error);
      setErrors({
        ...errors,
        submit: error.message || "Registration failed. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (registrationSuccess) {
    return (
      <div className="success-message">
        <CheckCircle className="success-icon" />
        <h2>Registration Successful!</h2>
        <p>
          Your travel agent account has been created successfully. You will be redirected
          to the login page shortly.
        </p>
        <div className="redirecting">
          <span>Redirecting...</span>
        </div>
      </div>
    );
  }

  return (
    <div className=" min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-100 via-emerald-100 to-white pt-5 pb-5">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-8 animate-fade-in-up">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-emerald-600">Become a Travel Agent</h1>
          <p className="text-gray-500">Join our network of professional travel agents</p>
        </div>
        {/* </div> */}

        <div className="registration-card">
          <form onSubmit={handleSubmit}>
            <div className="form-content">
              {/* Profile Image */}
              <div className="profile-image-container">
                <div className="profile-image">
                  {imagePreview ? (
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Profile preview"
                      className="preview-image"
                    />
                  ) : (
                    <Camera className="camera-icon" />
                  )}
                </div>
                <label className="upload-button">
                  <Camera className="upload-icon" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden-input"
                  />
                </label>
              </div>

              {/* Account Information */}
              <div className="form-section">
                <h2 className="section-title">Account Information</h2>

                <div className="form-fields">
                  <div className="form-field">
                    <label htmlFor="username">Username</label>
                    <div className="input-container">
                      <User className="input-icon" />
                      <input
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="Your username"
                        className={errors.username ? "input-error" : ""}
                      />
                    </div>
                    {errors.username && (
                      <p className="error-message">{errors.username}</p>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="email">Email</label>
                    <div className="input-container">
                      <Mail className="input-icon" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Your email address"
                        className={errors.email ? "input-error" : ""}
                      />
                    </div>
                    {errors.email && <p className="error-message">{errors.email}</p>}
                  </div>

                  <div className="form-row">
                    <div className="form-field">
                      <label htmlFor="password">Password</label>
                      <div className="input-container">
                        <Lock className="input-icon" />
                        <input
                          id="password"
                          name="password"
                          type="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Password"
                          className={errors.password ? "input-error" : ""}
                        />
                      </div>
                      {errors.password && (
                        <p className="error-message">{errors.password}</p>
                      )}
                    </div>

                    <div className="form-field">
                      <label htmlFor="confirmPassword">Confirm</label>
                      <div className="input-container">
                        <Lock className="input-icon" />
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type="password"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="Confirm"
                          className={errors.confirmPassword ? "input-error" : ""}
                        />
                      </div>
                      {errors.confirmPassword && (
                        <p className="error-message">{errors.confirmPassword}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Professional Information */}
              <div className="form-section">
                <h2 className="section-title">Personal & Professional Details</h2>

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="city">City</label>
                    <div className="input-container">
                      <MapPin className="input-icon" />
                      <input
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="Your city"
                        className={errors.city ? "input-error" : ""}
                      />
                    </div>
                    {errors.city && <p className="error-message">{errors.city}</p>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="phone">Phone</label>
                    <div className="input-container">
                      <Phone className="input-icon" />
                      <input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Phone number"
                        className={errors.phone ? "input-error" : ""}
                      />
                    </div>
                    {errors.phone && <p className="error-message">{errors.phone}</p>}
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="experience">Years of Experience</label>
                  <div className="input-container">
                    <Briefcase className="input-icon" />
                    <input
                      id="experience"
                      name="experience"
                      type="number"
                      min="0"
                      value={formData.experience}
                      onChange={handleChange}
                      placeholder="Years of experience"
                      className={errors.experience ? "input-error" : ""}
                    />
                  </div>
                  {errors.experience && (
                    <p className="error-message">{errors.experience}</p>
                  )}
                </div>

                <div className="form-field">
                  <label>Languages Spoken</label>
                  <div className="tags-container">
                    {availableLanguages.map((language) => (
                      <button
                        key={language}
                        type="button"
                        className={`tag ${
                          formData.languages.includes(language) ? "tag-selected" : ""
                        }`}
                        onClick={() => handleLanguageToggle(language)}
                      >
                        {language}
                      </button>
                    ))}
                  </div>
                  {errors.languages && (
                    <p className="error-message">{errors.languages}</p>
                  )}
                </div>

                <div className="form-field">
                  <label>Specialties</label>
                  <div className="tags-container">
                    {availableSpecialties.map((specialty) => (
                      <button
                        key={specialty}
                        type="button"
                        className={`tag ${
                          formData.specialties.includes(specialty) ? "tag-selected" : ""
                        }`}
                        onClick={() => handleSpecialtyToggle(specialty)}
                      >
                        {specialty}
                      </button>
                    ))}
                  </div>
                  {errors.specialties && (
                    <p className="error-message">{errors.specialties}</p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="bio">Bio</label>
                  <textarea
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Tell us about yourself and your experience as a travel agent..."
                    rows={4}
                    className={errors.bio ? "textarea-error" : ""}
                  />
                  <p className="char-count">
                    {formData.bio.length}/300 characters (minimum 50)
                  </p>
                  {errors.bio && <p className="error-message">{errors.bio}</p>}
                </div>
              </div>

              {/* Pricing Information */}
              <div className="form-section">
                <h2 className="section-title">Pricing Information</h2>
                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="priceAmount">Price Amount</label>
                    <div className="input-container">
                      <input
                        id="priceAmount"
                        name="price.amount"
                        type="number"
                        value={formData.price.amount}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            price: { ...formData.price, amount: e.target.value },
                          })
                        }
                        placeholder="Enter price amount"
                        className={errors.priceAmount ? "input-error" : ""}
                      />
                    </div>
                    {errors.priceAmount && (
                      <p className="error-message">{errors.priceAmount}</p>
                    )}
                  </div>
                  <div className="form-field">
                    <label htmlFor="priceCurrency">Currency</label>
                    <div className="input-container">
                      <select
                        id="priceCurrency"
                        value={formData.price.currency}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            price: {
                              ...formData.price,
                              currency: e.target.value,
                            },
                          })
                        }
                      >
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Location Information */}
              <div className="form-section">
                <h2 className="section-title">Location Details</h2>
                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="country">Country</label>
                    <div className="input-container">
                      <Globe className="input-icon" />
                      <input
                        id="country"
                        value={formData.location.country}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            location: {
                              ...formData.location,
                              country: e.target.value,
                            },
                          })
                        }
                        placeholder="Country"
                        className={errors.country ? "input-error" : ""}
                      />
                    </div>
                    {errors.country && <p className="error-message">{errors.country}</p>}
                  </div>
                  <div className="form-field">
                    <label htmlFor="state">State</label>
                    <div className="input-container">
                      <MapPin className="input-icon" />
                      <input
                        id="state"
                        value={formData.location.state}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            location: {
                              ...formData.location,
                              state: e.target.value,
                            },
                          })
                        }
                        placeholder="State"
                        className={errors.state ? "input-error" : ""}
                      />
                    </div>
                    {errors.state && <p className="error-message">{errors.state}</p>}
                  </div>
                  <div className="form-field">
                    <label htmlFor="locationCity">City</label>
                    <div className="input-container">
                      <MapPin className="input-icon" />
                      <input
                        id="locationCity"
                        value={formData.location.city}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            location: {
                              ...formData.location,
                              city: e.target.value,
                            },
                          })
                        }
                        placeholder="City"
                        className={errors.locationCity ? "input-error" : ""}
                      />
                    </div>
                    {errors.locationCity && (
                      <p className="error-message">{errors.locationCity}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Error message */}
              {errors.submit && (
                <div className="submit-error">
                  <AlertCircle className="error-icon" />
                  <span>{errors.submit}</span>
                </div>
              )}
            </div>

            <div className="form-footer">
              <button type="submit" className="submit-button" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <div className="spinner"></div>
                    Registering...
                  </>
                ) : (
                  "Register as Agent"
                )}
              </button>

              <p className="login-link">
                Already have an account? <a href="/">Sign in</a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AgentRegistration;
