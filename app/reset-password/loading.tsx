export default function Loading() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0e0a06',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 400,
        textAlign: 'center',
        color: '#f5ede0',
      }}>
        <div style={{ 
          width: 40, 
          height: 40, 
          border: '3px solid rgba(232,162,75,0.3)', 
          borderTop: '3px solid #e8a24b', 
          borderRadius: '50%', 
          animation: 'spin 1s linear infinite', 
          margin: '0 auto 1rem' 
        }} />
        <p>Loading reset form...</p>
      </div>
    </div>
  );
}
