import './SimpleChart.css';

const SimpleChart = ({ data, title }) => {
  const maxValue = Math.max(...data.map(d => d.files));

  return (
    <div className="simple-chart">
      <h3 className="chart-title">{title}</h3>
      <div className="chart-container">
        <div className="chart-bars">
          {data.map((item, index) => {
            const height = (item.files / maxValue) * 100;
            return (
              <div key={index} className="chart-bar-wrapper">
                <div className="chart-bar-container">
                  <div
                    className="chart-bar"
                    style={{ height: `${height}%` }}
                  >
                    <span className="bar-value">{item.files}</span>
                  </div>
                </div>
                <div className="chart-label">
                  {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SimpleChart;
