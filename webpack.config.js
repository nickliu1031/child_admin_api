const path = require('path');
const webpack = require('webpack');
const nodeExternals = require('webpack-node-externals');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = function (env) {
    return {
        mode: 'production',
        entry: './app.js',
        target: 'node',
        output: {
            path: path.resolve(__dirname, 'dist'),
            filename: 'app.js'
        },
        // externals: [nodeExternals()],
        plugins: [

            new webpack.DefinePlugin({
                'process.env.GOOGLE_APPLICATION_CREDENTIALS': JSON.stringify(env.GOOGLE_APPLICATION_CREDENTIALS)
            }),

            
        ]
    }
}
