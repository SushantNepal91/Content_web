const React = require('react');

module.exports = ({ children, href }) => React.createElement('a', { href }, children);
