
import React, { useState } from 'react';
import { login } from '../services/authService';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import Input from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

const Login: React.FC = () => {
  const { addToast } = useToast();
  
  const [rut, setRut] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rut || !password) {
      addToast({ message: 'Por favor ingrese RUT y contraseña', type: 'warning' });
      return;
    }
    setLoading(true);

    try {
      const res = await login(rut, password);
      localStorage.setItem("user", JSON.stringify(res.data));
      addToast({ message: 'Sesión iniciada correctamente', type: 'success' });
    } catch (err) {
      addToast({ message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <img
              src="https://www.unifrutti.com/wp-content/uploads/2021/11/LOGO-UNIFRUTTI-2021.png"
              alt="Unifrutti Logo"
              className="h-16 mx-auto mb-4"
            />
            <h1 className="text-2xl font-bold text-cku-blue">Planillas CKU</h1>
            <p className="text-gray-500 mt-2">Sistema de Aseguramiento de Calidad</p>
        </div>

        <Card className="shadow-xl border-t-4 border-t-cku-blue">
            <CardHeader>
                <h2 className="text-xl font-semibold text-gray-800 text-center">Iniciar Sesión</h2>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <Input 
                            label="RUT" 
                            placeholder="Ej: 11.111.111-1" 
                            value={rut}
                            onChange={(e) => setRut(e.target.value)}
                            disabled={loading}
                            autoFocus
                        />
                    </div>
                    <div>
                        <Input 
                            label="Contraseña" 
                            type="password"
                            placeholder="Ingrese su contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                        />
                    </div>
                    
                    <Button 
                        type="submit" 
                        className="w-full bg-cku-blue hover:bg-blue-800 text-white" 
                        disabled={loading}
                    >
                        {loading ? 'Verificando...' : 'Ingresar'}
                    </Button>
                </form>

                <div className="mt-6 text-center text-xs text-gray-400">
                    <p>Acceso restringido a personal autorizado.</p>
                    <p>Unifrutti Chile &copy; {new Date().getFullYear()}</p>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
