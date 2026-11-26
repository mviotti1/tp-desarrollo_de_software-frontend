describe('enviarMensaje', () => {
  it('passes', () => {
    // login colectivo
    cy.visit('https://two026-2c-mxn-tp-frontend-2026-2c-grupo-orhu.onrender.com/')
    const botonIngresar = cy.get(
      ".header-account .text-link"
    )
    botonIngresar.click()
    cy.get('input[name="usuario"]').type('colectivotest');
    cy.get('input[name="password"]').type('12345678');
    const botonSubmit = cy.get(
      ".button.form-submit"
    )
    botonSubmit.click()
    cy.contains('h1', 'Hola,', { timeout: 30000 }).should('be.visible')

    //ir sección mensajes
    const pestanaMensajes = cy.contains(
      '.workspace-nav.wrap > a',
      'Mensajes'
    )
    pestanaMensajes.click()
    cy.contains('h1', 'Mensajes', { timeout: 30000 }).should('be.visible')
    
    //seleccionamos colaboradora
    const camposFormulario = cy.get(
      '.message-composer fieldset',
      { timeout: 30000 }
    )
    camposFormulario.should('not.have.attr', 'disabled')
    const dropdownElegirColaboradora = cy.get(
      '.message-composer .select-trigger'
    )
    dropdownElegirColaboradora.click()
    const opcionColaboradoraTest = cy.contains(
      '.select-option',
      'colaboradoraTest_E2E',
      { timeout: 15000 }
    )
    opcionColaboradoraTest.click()

    cy.contains('.message-composer .select-trigger', 'colaboradoraTest_E2E', { timeout: 30000 }).should('be.visible')

    //enviamos el mensaje
    const campoMensaje = cy.get(
      '.message-composer textarea'
    )
    const mensajeATestear = `Mensaje de prueba ${Date.now()}`
    campoMensaje.type(mensajeATestear)
    const botonEnviarMensaje = cy.get(
    '.message-composer .button.form-submit'
    )
    botonEnviarMensaje.click()

    //esperamos la confirmación del envío
    cy.contains('.form-success', 'Tu mensaje fue enviado', { timeout: 30000 }).should('be.visible')

    //deslogeamos
    const botonSalir = cy.get(
    '.logout-button'
    )
    botonSalir.click()

    // login colaboradora
    const botonIngresar2 = cy.get(
      ".header-account .text-link"
    )
    botonIngresar2.click()
    cy.get('input[name="usuario"]').type('colaboradoratest');
    cy.get('input[name="password"]').type('12345678');
    const botonSubmit2 = cy.get(
      ".button.form-submit"
    )
    botonSubmit2.click()
    cy.contains('h1', 'Hola,', { timeout: 30000 }).should('be.visible')

    //ir sección avisos
    const pestanaMensajes2 = cy.contains(
      '.workspace-nav.wrap > a',
      'Avisos'
    )
    pestanaMensajes2.click()

    //click en mensajes recibidos
    const botonMensajesRecibidos = cy.get(
      '#inbox-primary-tab'
    )
    botonMensajesRecibidos.click()

    //validamos que se haya recibido el msj
    cy.contains('.inbox-cards article', mensajeATestear, { timeout: 30000 }).should('be.visible')
  })
})