import './Button.css';

const Button = ({ children, variant = 'primary', onClick, disabled, type = 'button', fullWidth }) => {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${fullWidth ? 'btn-full-width' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
