import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Carousel } from 'react-responsive-carousel';
import "react-responsive-carousel/lib/styles/carousel.min.css";
import './App.css';

// Configuração da API
const API_BASE_URL = 'http://localhost:5000';

function App() {
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [currentSection, setCurrentSection] = useState('inicio');

  // Carregar cardápio
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`${API_BASE_URL}/cardapio`);
        
        if (response.data.success) {
          setMenuItems(response.data.data);
        } else {
          setError('Falha ao carregar o cardápio');
        }
      } catch (err) {
        console.error('Erro ao buscar cardápio:', err);
        setError('Erro ao carregar o cardápio. Verifique se o servidor está rodando.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMenu();
  }, []);

  // Adicionar item ao carrinho
  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    
    if (existingItem) {
      setCart(cart.map(cartItem => 
        cartItem.id === item.id 
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  // Remover item do carrinho
  const removeFromCart = (itemId) => {
    const existingItem = cart.find(item => item.id === itemId);
    
    if (existingItem.quantity > 1) {
      setCart(cart.map(item => 
        item.id === itemId 
          ? { ...item, quantity: item.quantity - 1 }
          : item
      ));
    } else {
      setCart(cart.filter(item => item.id !== itemId));
    }
  };

  // Calcular total
  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.preco * item.quantity), 0);
  };

  // Enviar pedido
  const submitOrder = async () => {
    if (!customerName.trim()) {
      setError('Por favor, informe seu nome');
      return;
    }

    if (cart.length === 0) {
      setError('Seu carrinho está vazio');
      return;
    }

    try {
      setIsLoading(true);
      setError('');

      // 1. Criar comanda
      const comandaResponse = await axios.post(`${API_BASE_URL}/comanda`, {
        mesa: 'WEB',
        nome_cliente: customerName
      });

      if (!comandaResponse.data.success) {
        throw new Error(comandaResponse.data.message || 'Erro ao criar comanda');
      }

      const comandaId = comandaResponse.data.comanda_id;

      // 2. Criar pedido
      const pedidoItens = cart.map(item => ({
        prato_id: item.id,
        quantidade: item.quantity
      }));

      const pedidoResponse = await axios.post(`${API_BASE_URL}/pedido`, {
        comanda_id: comandaId,
        nome_cliente: customerName,
        itens: pedidoItens
      });

      if (pedidoResponse.data.success) {
        setOrderSuccess(true);
        setOrderId(pedidoResponse.data.pedido_id);
        setCart([]);
      } else {
        throw new Error(pedidoResponse.data.message || 'Erro ao criar pedido');
      }
    } catch (err) {
      console.error('Erro ao enviar pedido:', err);
      setError(err.response?.data?.message || 'Erro ao processar pedido');
    } finally {
      setIsLoading(false);
    }
  };

  // Reiniciar pedido
  const resetOrder = () => {
    setOrderSuccess(false);
    setOrderId(null);
    setCustomerName('');
  };

  // Renderizar conteúdo com base na seção atual
  const renderContent = () => {
    switch(currentSection) {
      case 'sobre':
        return (
          <div className="content-section">
            <h2>Quem Somos</h2>
            <p>Bem-vindo ao nosso sushi bar! Oferecemos os melhores sushis da cidade, preparados com ingredientes frescos e selecionados.</p>
          </div>
        );
      case 'produtos':
        return (
          <div className="content-section">
            <h2>Nossos Produtos</h2>
            <div className="products-grid">
              {menuItems.map(item => (
                <div key={item.id} className="product-card">
                  <div className="product-image">
                    {item.imagem ? (
                      <img src={item.imagem} alt={item.nome} />
                    ) : (
                      <div className="image-placeholder">Sem imagem</div>
                    )}
                  </div>
                  <div className="product-info">
                    <h3>{item.nome}</h3>
                    <p>{item.descricao}</p>
                    <div className="product-actions">
                      <span className="product-price">R$ {item.preco.toFixed(2)}</span>
                      <button onClick={() => addToCart(item)} disabled={isLoading}>
                        Adicionar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'contato':
        return (
          <div className="content-section">
            <h2>Contato</h2>
            <p>Entre em contato conosco:</p>
            <p>Telefone: (XX) XXXX-XXXX</p>
            <p>Email: contato@sushibar.com</p>
            <p>Endereço: Rua Exemplo, 123 - Centro</p>
          </div>
        );
      case 'carrinho':
        return (
          <div className="content-section">
            <h2>Seu Pedido</h2>
            
            {cart.length === 0 ? (
              <p className="empty-cart">Seu carrinho está vazio</p>
            ) : (
              <>
                <ul className="cart-items">
                  {cart.map(item => (
                    <li key={item.id} className="cart-item">
                      <div className="cart-item-info">
                        <span className="item-name">{item.nome}</span>
                        <span className="item-quantity">x {item.quantity}</span>
                      </div>
                      <div className="cart-item-actions">
                        <span className="item-total">
                          R$ {(item.preco * item.quantity).toFixed(2)}
                        </span>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          disabled={isLoading}
                        >
                          Remover
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                
                <div className="cart-total">
                  <strong>Total: R$ {calculateTotal().toFixed(2)}</strong>
                </div>
                
                <div className="customer-info">
                  <input
                    type="text"
                    placeholder="Seu nome"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
                
                <button 
                  className="submit-order"
                  onClick={submitOrder}
                  disabled={isLoading || cart.length === 0 || !customerName.trim()}
                >
                  {isLoading ? 'Processando...' : 'Finalizar Pedido'}
                </button>
              </>
            )}
          </div>
        );
      default: // 'inicio'
        return (
          <>
            <section className="menu-section">
              <h2>Cardápio</h2>
              
              <Carousel 
                showArrows={true} 
                showThumbs={false} 
                infiniteLoop={true}
                autoPlay={true}
                interval={5000}
                className="menu-carousel"
              >
                {menuItems.map(item => (
                  <div key={item.id} className="carousel-item">
                    <div className="item-image">
                      {item.imagem ? (
                        <img src={item.imagem} alt={item.nome} />
                      ) : (
                        <div className="image-placeholder">Sem imagem</div>
                      )}
                    </div>
                    <div className="item-info">
                      <h3>{item.nome}</h3>
                      <p>{item.descricao}</p>
                      <div className="item-actions">
                        <span className="item-price">R$ {item.preco.toFixed(2)}</span>
                        <button 
                          onClick={() => addToCart(item)}
                          disabled={isLoading}
                        >
                          Adicionar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </Carousel>
            </section>

            <section className="cart-section">
              <h2>Seu Pedido</h2>
              
              {cart.length === 0 ? (
                <p className="empty-cart">Seu carrinho está vazio</p>
              ) : (
                <>
                  <ul className="cart-items">
                    {cart.map(item => (
                      <li key={item.id} className="cart-item">
                        <div className="cart-item-info">
                          <span className="item-name">{item.nome}</span>
                          <span className="item-quantity">x {item.quantity}</span>
                        </div>
                        <div className="cart-item-actions">
                          <span className="item-total">
                            R$ {(item.preco * item.quantity).toFixed(2)}
                          </span>
                          <button 
                            onClick={() => removeFromCart(item.id)}
                            disabled={isLoading}
                          >
                            Remover
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  
                  <div className="cart-total">
                    <strong>Total: R$ {calculateTotal().toFixed(2)}</strong>
                  </div>
                  
                  <div className="customer-info">
                    <input
                      type="text"
                      placeholder="Seu nome"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                  
                  <button 
                    className="submit-order"
                    onClick={submitOrder}
                    disabled={isLoading || cart.length === 0 || !customerName.trim()}
                  >
                    {isLoading ? 'Processando...' : 'Finalizar Pedido'}
                  </button>
                </>
              )}
            </section>
          </>
        );
    }
  };

  if (isLoading && menuItems.length === 0) {
    return (
      <div className="app">
        <header className="app-header">
          <h1>Sushi Bar Delivery</h1>
          <nav className="main-nav">
            <ul>
              <li><button className={currentSection === 'inicio' ? 'active' : ''} onClick={() => setCurrentSection('inicio')}>Início</button></li>
              <li><button className={currentSection === 'sobre' ? 'active' : ''} onClick={() => setCurrentSection('sobre')}>Sobre</button></li>
              <li><button className={currentSection === 'produtos' ? 'active' : ''} onClick={() => setCurrentSection('produtos')}>Produtos</button></li>
              <li><button className={currentSection === 'contato' ? 'active' : ''} onClick={() => setCurrentSection('contato')}>Contato</button></li>
              <li><button className={currentSection === 'carrinho' ? 'active' : ''} onClick={() => setCurrentSection('carrinho')}>Carrinho ({cart.reduce((total, item) => total + item.quantity, 0)})</button></li>
            </ul>
          </nav>
        </header>
        <div className="loading">Carregando cardápio...</div>
      </div>
    );
  }

  if (error && menuItems.length === 0) {
    return (
      <div className="app">
        <header className="app-header">
          <h1>Sushi Bar Delivery</h1>
          <nav className="main-nav">
            <ul>
              <li><button className={currentSection === 'inicio' ? 'active' : ''} onClick={() => setCurrentSection('inicio')}>Início</button></li>
              <li><button className={currentSection === 'sobre' ? 'active' : ''} onClick={() => setCurrentSection('sobre')}>Sobre</button></li>
              <li><button className={currentSection === 'produtos' ? 'active' : ''} onClick={() => setCurrentSection('produtos')}>Produtos</button></li>
              <li><button className={currentSection === 'contato' ? 'active' : ''} onClick={() => setCurrentSection('contato')}>Contato</button></li>
              <li><button className={currentSection === 'carrinho' ? 'active' : ''} onClick={() => setCurrentSection('carrinho')}>Carrinho ({cart.reduce((total, item) => total + item.quantity, 0)})</button></li>
            </ul>
          </nav>
        </header>
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Sushi Bar Delivery</h1>
        <nav className="main-nav">
          <ul>
            <li><button className={currentSection === 'inicio' ? 'active' : ''} onClick={() => setCurrentSection('inicio')}>Início</button></li>
            <li><button className={currentSection === 'sobre' ? 'active' : ''} onClick={() => setCurrentSection('sobre')}>Sobre</button></li>
            <li><button className={currentSection === 'produtos' ? 'active' : ''} onClick={() => setCurrentSection('produtos')}>Produtos</button></li>
            <li><button className={currentSection === 'contato' ? 'active' : ''} onClick={() => setCurrentSection('contato')}>Contato</button></li>
            <li><button className={currentSection === 'carrinho' ? 'active' : ''} onClick={() => setCurrentSection('carrinho')}>Carrinho ({cart.reduce((total, item) => total + item.quantity, 0)})</button></li>
          </ul>
        </nav>
        {orderSuccess && currentSection === 'inicio' && (
          <button className="reset-button" onClick={resetOrder}>
            Novo Pedido
          </button>
        )}
      </header>

      <main className="app-main">
        {orderSuccess && currentSection === 'inicio' ? (
          <div className="success-message">
            <h2>Pedido Realizado com Sucesso!</h2>
            <p>Seu pedido #{orderId} foi recebido e está sendo preparado.</p>
            <p>Obrigado, {customerName}!</p>
          </div>
        ) : (
          renderContent()
        )}
      </main>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError('')}>Fechar</button>
        </div>
      )}
    </div>
  );
}

export default App;