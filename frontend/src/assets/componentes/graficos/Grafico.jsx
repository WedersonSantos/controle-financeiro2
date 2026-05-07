import { PieChart, Pie, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import styles from './Grafico.module.css';

export default function Grafico({ tipo = 'pizza', dados, titulo, altura = 300 }) {
  const cores = ['#A5576C', '#C97A8F', '#E8A8B8', '#F3D9D4', '#8e4659', '#10b981', '#f59e0b', '#3b82f6'];

  if (!dados || dados.length === 0) {
    return (
      <div className={styles.container}>
        <h3>{titulo}</h3>
        <div className={styles.vazio}>
          <p>Sem dados disponíveis</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h3>{titulo}</h3>
      <ResponsiveContainer width="100%" height={altura}>
        {tipo === 'pizza' && (
          <PieChart>
            <Pie
              data={dados}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {dados.map((_, index) => (
                <Cell key={`cell-${index}`} fill={cores[index % cores.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} />
          </PieChart>
        )}

        {tipo === 'barra' && (
          <BarChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} />
            <Bar dataKey="value" fill="#A5576C" radius={[8, 8, 0, 0]} />
          </BarChart>
        )}

        {tipo === 'linha' && (
          <LineChart data={dados}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} />
            <Legend />
            <Line
              type="monotone"
              dataKey="receita"
              stroke="#10b981"
              name="Receita"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="despesa"
              stroke="#ef4444"
              name="Despesa"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="lucro"
              stroke="#A5576C"
              name="Lucro"
              strokeWidth={2}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
