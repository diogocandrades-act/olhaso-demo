/**
 * OlhaSó — comportamento do cabeçalho.
 *
 * - [data-os-abrir="id"]   abre uma <dialog> (menu lateral, newsletter).
 * - [data-os-fechar]       fecha a <dialog> em que está.
 * - [data-os-alternar="id"] mostra e esconde um painel (busca).
 *
 * A <dialog> nativa já cuida de prender o foco, fechar com Esc e devolver o foco.
 */
( function () {
	'use strict';

	function botoesQueAbrem( id ) {
		return document.querySelectorAll( '[data-os-abrir="' + id + '"]' );
	}

	function marcar( id, aberto ) {
		botoesQueAbrem( id ).forEach( function ( botao ) {
			botao.setAttribute( 'aria-expanded', aberto ? 'true' : 'false' );
		} );
	}

	// Abrir janelas.
	document.querySelectorAll( '[data-os-abrir]' ).forEach( function ( botao ) {
		botao.addEventListener( 'click', function () {
			var id = botao.getAttribute( 'data-os-abrir' );
			var janela = document.getElementById( id );
			if ( ! janela || typeof janela.showModal !== 'function' ) {
				return;
			}
			// Se o botão está dentro de outra janela (ex.: newsletter dentro do menu), fecha a de fora.
			var mae = botao.closest( 'dialog[open]' );
			if ( mae ) {
				mae.close();
			}
			if ( ! janela.open ) {
				janela.showModal();
				marcar( id, true );
			}
		} );
	} );

	document.querySelectorAll( 'dialog' ).forEach( function ( janela ) {
		// Fechar pelo botão.
		janela.querySelectorAll( '[data-os-fechar]' ).forEach( function ( botao ) {
			botao.addEventListener( 'click', function () {
				janela.close();
			} );
		} );

		// Fechar clicando fora (no fundo escurecido).
		janela.addEventListener( 'click', function ( evento ) {
			if ( evento.target !== janela ) {
				return;
			}
			var caixa = janela.getBoundingClientRect();
			var dentro = evento.clientX >= caixa.left && evento.clientX <= caixa.right &&
				evento.clientY >= caixa.top && evento.clientY <= caixa.bottom;
			if ( ! dentro ) {
				janela.close();
			}
		} );

		janela.addEventListener( 'close', function () {
			marcar( janela.id, false );
		} );
	} );

	// Mostrar e esconder a busca.
	document.querySelectorAll( '[data-os-alternar]' ).forEach( function ( botao ) {
		var painel = document.getElementById( botao.getAttribute( 'data-os-alternar' ) );
		if ( ! painel ) {
			return;
		}
		botao.addEventListener( 'click', function () {
			var abrir = ! painel.classList.contains( 'esta-aberta' );
			painel.classList.toggle( 'esta-aberta', abrir );
			botao.setAttribute( 'aria-expanded', abrir ? 'true' : 'false' );
			if ( abrir ) {
				var campo = painel.querySelector( 'input[type="search"]' );
				if ( campo ) {
					campo.focus();
				}
			}
		} );
		painel.addEventListener( 'keydown', function ( evento ) {
			if ( evento.key === 'Escape' ) {
				painel.classList.remove( 'esta-aberta' );
				botao.setAttribute( 'aria-expanded', 'false' );
				botao.focus();
			}
		} );
	} );

	// Cabeçalho fixo: fica mais baixo e com sombra quando a página rola.
	var cabecalho = document.querySelector( '.os-cabecalho' );
	if ( cabecalho ) {
		var aoRolar = function () {
			// Margem dupla (60/10) para não "piscar" quando o cabeçalho muda de altura.
			if ( window.scrollY > 60 ) {
				cabecalho.classList.add( 'esta-rolando' );
			} else if ( window.scrollY < 10 ) {
				cabecalho.classList.remove( 'esta-rolando' );
			}
		};
		window.addEventListener( 'scroll', aoRolar, { passive: true } );
		aoRolar();
	}

	// Compartilhar: copiar link e Instagram (que não tem link de compartilhamento).
	document.querySelectorAll( '[data-os-compartilhar]' ).forEach( function ( bloco ) {
		var url = bloco.getAttribute( 'data-url' );
		var titulo = bloco.getAttribute( 'data-titulo' );
		var aviso = bloco.querySelector( '.os-compartilhar__aviso' );

		var avisar = function ( texto ) {
			if ( ! aviso ) {
				return;
			}
			aviso.textContent = texto;
			window.setTimeout( function () {
				aviso.textContent = '';
			}, 4000 );
		};

		var copiar = function ( mensagem ) {
			if ( navigator.clipboard && navigator.clipboard.writeText ) {
				navigator.clipboard.writeText( url ).then( function () {
					avisar( mensagem );
				}, function () {
					window.prompt( 'Copie o link:', url );
				} );
			} else {
				window.prompt( 'Copie o link:', url );
			}
		};

		var botaoCopiar = bloco.querySelector( '[data-os-copiar]' );
		if ( botaoCopiar ) {
			botaoCopiar.addEventListener( 'click', function () {
				copiar( 'Link copiado!' );
			} );
		}

		var botaoInsta = bloco.querySelector( '[data-os-instagram]' );
		if ( botaoInsta ) {
			botaoInsta.addEventListener( 'click', function () {
				// No celular, abre o menu de compartilhar do aparelho (onde aparece o Instagram).
				if ( navigator.share && window.matchMedia( '(pointer: coarse)' ).matches ) {
					navigator.share( { title: titulo, url: url } ).catch( function () {} );
				} else {
					copiar( 'Link copiado! Cole no Instagram (Stories ou Direct).' );
				}
			} );
		}
	} );

	// Carrossel (OlhaSó Play): setas rolam uma "página"; somem quando não há mais para onde ir.
	document.querySelectorAll( '[data-os-carrossel]' ).forEach( function ( carrossel ) {
		var trilho = carrossel.querySelector( '.os-carrossel__trilho' );
		var anterior = carrossel.querySelector( '[data-os-carrossel-anterior]' );
		var proxima = carrossel.querySelector( '[data-os-carrossel-proxima]' );
		if ( ! trilho ) {
			return;
		}
		var atualizar = function () {
			var fim = trilho.scrollWidth - trilho.clientWidth - 4;
			if ( anterior ) {
				anterior.disabled = trilho.scrollLeft <= 4;
			}
			if ( proxima ) {
				proxima.disabled = trilho.scrollLeft >= fim;
			}
		};
		var rolar = function ( direcao ) {
			trilho.scrollBy( { left: direcao * trilho.clientWidth * 0.9, behavior: 'smooth' } );
		};
		if ( anterior ) {
			anterior.addEventListener( 'click', function () {
				rolar( -1 );
			} );
		}
		if ( proxima ) {
			proxima.addEventListener( 'click', function () {
				rolar( 1 );
			} );
		}
		trilho.addEventListener( 'scroll', atualizar, { passive: true } );
		window.addEventListener( 'resize', atualizar );
		atualizar();
	} );

	// Na barra de editorias que rola no celular, deixa o item ativo à vista.
	var ativo = document.querySelector( '.os-nav__lista [aria-current="page"], .os-nav__lista .current-menu-item > a' );
	if ( ativo && ativo.scrollIntoView && window.matchMedia( '(max-width: 900px)' ).matches ) {
		var lista = ativo.closest( '.os-nav__lista' );
		lista.scrollLeft = ativo.offsetLeft - 16;
	}
}() );
