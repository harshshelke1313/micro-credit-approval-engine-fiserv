export default function SkeletonLoader({ count = 3, height = 'h-16', className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {[...Array(count)].map((_, i) => (
        <div key={i} className={`skeleton ${height} rounded-xl`} />
      ))}
    </div>
  );
}
