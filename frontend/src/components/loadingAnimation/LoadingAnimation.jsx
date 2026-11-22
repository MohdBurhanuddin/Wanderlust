/**
 * A reusable loading animation component
 * @param {Object} props - Component props
 * @param {string} props.size - Size of the loading animation (xs, sm, md, lg, xl)
 * @param {string} props.color - Color of the loading animation
 * @param {string} props.text - Optional text to display below the loading animation
 * @param {boolean} props.fullPage - Whether to center the animation in the full page
 * @returns {JSX.Element} - Loading animation component
 */
const LoadingAnimation = ({
  size = "md",
  color = "blue",
  text = "Loading...",
  fullPage = false,
}) => {
  // Size classes
  const sizeClasses = {
    xs: "h-4 w-4 border-2",
    sm: "h-6 w-6 border-2",
    md: "h-8 w-8 border-3",
    lg: "h-12 w-12 border-4",
    xl: "h-16 w-16 border-4",
  };

  // Color classes
  const colorClasses = {
    blue: "border-blue-500 text-blue-500",
    red: "border-red-500 text-red-500",
    green: "border-green-500 text-green-500",
    yellow: "border-yellow-500 text-yellow-500",
    purple: "border-purple-500 text-purple-500",
    gray: "border-gray-500 text-gray-500",
  };

  // Get the appropriate classes based on size and color
  const spinnerSize = sizeClasses[size] || sizeClasses.md;
  const colorClass = colorClasses[color] || colorClasses.blue;
  const textColorClass = `text-${color}-500`;

  // Container classes for positioning
  const containerClasses = fullPage
    ? "flex flex-col items-center justify-center min-h-[60vh]"
    : "flex flex-col items-center";

  return (
    <div className={containerClasses}>
      <div
        className={`${spinnerSize} ${
          colorClass.split(" ")[0]
        } rounded-full border-t-transparent animate-spin`}
        role="status"
        aria-label="Loading"
      />
      {text && <p className={`mt-3 ${textColorClass}`}>{text}</p>}
    </div>
  );
};

export default LoadingAnimation;
